/**
 * ChatGEB — módulo de autenticação por e-mail, PILOTO PRIVADO.
 * Não é endpoint público. Todas as operações exigem requireAdmin_().
 * Requer Code.gs do GEB Conecta já existente.
 * NÃO executar setupPoc novamente. Executar authInitPoc() uma vez.
 */
const GEB_AUTH = Object.freeze({
  accounts: 'auth_accounts',
  challenges: 'auth_challenges',
  sessions: 'auth_sessions',
  secretKey: 'GEB_AUTH_POC_PEPPER',
  otpMinutes: 10,
  maxAttempts: 5,
  resendSeconds: 90,
  maxCodesPerDay: 6,
  sessionHours: 12
});

/** Cria somente abas NOVAS no Sheets existente; não altera mensagens e jobs. */
function authInitPoc() {
  requireAdmin_();
  const book = getBook_();
  const headers = {
    auth_accounts: ['id','email','email_verified_at','full_name','whatsapp_ddi','whatsapp_ddd','whatsapp_number','whatsapp_e164','birth_date','birthday_opt_in','updated_at'],
    auth_challenges: ['id','email','salt','code_hash','expires_at','attempts','status','created_at'],
    auth_sessions: ['id','account_id','token_hash','expires_at','revoked_at','created_at']
  };
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    Object.keys(headers).forEach(function(name) {
      let sheet = book.getSheetByName(name);
      if (!sheet) {
        sheet = book.insertSheet(name);
        sheet.getRange(1, 1, 1, headers[name].length).setValues([headers[name]]);
        sheet.setFrozenRows(1);
        if (name === GEB_AUTH.accounts) sheet.getRange('I:I').setNumberFormat('@');
      } else {
        const found = sheet.getRange(1,1,1,headers[name].length).getDisplayValues()[0];
        if (found.join('|') !== headers[name].join('|')) {
          throw new Error('Cabeçalhos diferentes na aba ' + name + '. Nenhum registro foi apagado.');
        }
      }
    });
    const props=PropertiesService.getScriptProperties();
    if (!props.getProperty(GEB_AUTH.secretKey)) {
      props.setProperty(GEB_AUTH.secretKey, Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid());
    }
    return {ready: true, spreadsheetUrl: book.getUrl(), tabs: Object.keys(headers)};
  } finally { lock.releaseLock(); }
}

/** Solicita código apenas para o e-mail administrador durante a homologação. */
function authRequestCode(email) {
  requireAdmin_();
  const normalized = authEmail_(email);
  authAllowPilot_(normalized);
  const book=authBook_();
  const lock=LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet=book.getSheetByName(GEB_AUTH.challenges);
    const rows=sheet.getDataRange().getValues();
    const now=Date.now();
    let newest=0;
    let today=0;
    for(let i=1;i<rows.length;i++) {
      if(String(rows[i][1]).toLowerCase() !== normalized) continue;
      const created=new Date(rows[i][7]).getTime();
      if(now-created<86400000 && now-created>=0) today++;
      if(created>newest) newest=created;
    }
    if(now-newest<GEB_AUTH.resendSeconds*1000) {
      throw new Error('Aguarde antes de solicitar outro código.');
    }
    if(today>=GEB_AUTH.maxCodesPerDay) {
      throw new Error('Limite diário de códigos atingido neste laboratório.');
    }
    if(MailApp.getRemainingDailyQuota()<1) {
      throw new Error('Sem quota disponível para envio de e-mail nesta conta Google.');
    }
    // UUID é aleatório; os últimos 20 bits são convertidos em 6 dígitos.
    const raw=Utilities.getUuid().replace(/-/g,'');
    const code=String(parseInt(raw.slice(0,8),16)%1000000).padStart(6,'0');
    const salt=Utilities.getUuid();
    const id=Utilities.getUuid();
    const created=new Date(now).toISOString();
    const expires=new Date(now+GEB_AUTH.otpMinutes*60000).toISOString();
    sheet.appendRow([id,normalized,salt,authHash_(salt+'|'+code),expires,0,'pending',created]);
    try {
      MailApp.sendEmail(normalized,'Seu código de acesso — ChatGEB',
        'Seu código para o teste privado do ChatGEB é: '+code+
        '\n\nEle vence em '+GEB_AUTH.otpMinutes+' minutos.'+
        '\nSe você não solicitou este acesso, ignore a mensagem.'+
        '\n\nGEB Conecta');
      sheet.getRange(sheet.getLastRow(),7).setValue('active');
      SpreadsheetApp.flush();
    } catch(err) {
      sheet.getRange(sheet.getLastRow(),7).setValue('send_failed');
      throw new Error('O código não foi enviado. Verifique as permissões e a quota do MailApp.');
    }
    return {ok:true,message:'Código enviado ao e-mail autorizado de teste.',expiresInMinutes:GEB_AUTH.otpMinutes};
  } finally {lock.releaseLock();}
}

/** Comprova posse do e-mail. O código nunca é salvo em texto puro. */
function authVerifyCode(email, code) {
  requireAdmin_();
  const normalized=authEmail_(email);
  authAllowPilot_(normalized);
  const typed=String(code||'').trim();
  if(!/^[0-9]{6}$/.test(typed)) throw new Error('Digite o código de seis números.');
  const book=authBook_();
  const lock=LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet=book.getSheetByName(GEB_AUTH.challenges);
    const rows=sheet.getDataRange().getValues();
    let idx=-1;
    for(let i=rows.length-1;i>0;i--) {
      if(String(rows[i][1]).toLowerCase()===normalized && String(rows[i][6])==='active') {idx=i;break;}
    }
    if(idx<0) throw new Error('Não existe código ativo. Solicite um novo.');
    const row=rows[idx];
    const rowIndex=idx+1;
    if(Date.now()>new Date(row[4]).getTime()) {
      sheet.getRange(rowIndex,7).setValue('expired');
      throw new Error('Código expirado. Solicite um novo.');
    }
    const attempts=Number(row[5]||0)+1;
    sheet.getRange(rowIndex,6).setValue(attempts);
    if(attempts>=GEB_AUTH.maxAttempts)sheet.getRange(rowIndex,7).setValue('locked');
    if(!authSame_(String(row[3]),authHash_(String(row[2])+'|'+typed))) {
      throw new Error(attempts>=GEB_AUTH.maxAttempts?'Limite de tentativas atingido.':'Código incorreto.');
    }
    sheet.getRange(rowIndex,7).setValue('used');
    const accounts=book.getSheetByName(GEB_AUTH.accounts);
    const accountRows=accounts.getDataRange().getValues();
    let accountId='';
    for(let i=1;i<accountRows.length;i++){
      if(String(accountRows[i][1]).toLowerCase()===normalized){accountId=String(accountRows[i][0]);break;}
    }
    if(!accountId){
      accountId=Utilities.getUuid();
      accounts.appendRow([accountId,normalized,new Date().toISOString(),'','','','','','','false',new Date().toISOString()]);
    }
    const token=Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');
    const sessions=book.getSheetByName(GEB_AUTH.sessions);
    sessions.appendRow([
      Utilities.getUuid(),accountId,authHash_('session|'+token),
      new Date(Date.now()+GEB_AUTH.sessionHours*3600000).toISOString(),
      '',new Date().toISOString()
    ]);
    SpreadsheetApp.flush();
    return {sessionToken:token,account:authAccount_(book,accountId)};
  } finally {lock.releaseLock();}
}

/** Consulta perfil SOMENTE do titular da sessão, nunca por ID arbitrário. */
function authGetProfile(sessionToken) {
  requireAdmin_();
  const book=authBook_();
  const session=authSession_(book,sessionToken);
  return authAccount_(book,session.accountId);
}

/** Nome, DDI, DDD, WhatsApp e aniversário são editáveis. */
function authSaveProfile(sessionToken, data) {
  requireAdmin_();
  const name=String((data&&data.fullName)||'').trim().replace(/\s+/g,' ');
  const ddi=String((data&&data.ddi)||'').replace(/[^\d]/g,'');
  const ddd=String((data&&data.ddd)||'').replace(/[^\d]/g,'');
  const number=String((data&&data.number)||'').replace(/[^\d]/g,'');
  const birth=String((data&&data.birthDate)||'');
  const birthday=Boolean(data&&data.birthdayOptIn);
  if(name.length<3 || name.length>120 || !/^[^\r\n<>]{3,120}$/.test(name) || name.split(' ').length<2){
    throw new Error('Informe nome completo, com pelo menos duas palavras.');
  }
  if(!/^[1-9]\d{0,2}$/.test(ddi) || !/^\d{1,4}$/.test(ddd) || !/^\d{6,12}$/.test(number) ||
     (ddi+ddd+number).length<8 || (ddi+ddd+number).length>15) {
    throw new Error('Informe DDI, código de área (DDD) e número válidos.');
  }
  const normalizedBirth=authBirth_(birth);
  const book=authBook_();
  const lock=LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const session=authSession_(book,sessionToken);
    const sheet=book.getSheetByName(GEB_AUTH.accounts);
    const rows=sheet.getDataRange().getValues();
    for(let i=1;i<rows.length;i++){
      if(String(rows[i][0])!==session.accountId)continue;
      sheet.getRange(i+1,4,1,8).setValues([[
        name,'+'+ddi,ddd,number,'+'+ddi+ddd+number,
        normalizedBirth,birthday?'true':'false',new Date().toISOString()
      ]]);
      SpreadsheetApp.flush();
      return authAccount_(book,session.accountId);
    }
    throw new Error('Conta não encontrada.');
  }finally{lock.releaseLock();}
}

function authSignOut(sessionToken) {
  requireAdmin_();
  const book=authBook_();
  const session=authSession_(book,sessionToken);
  book.getSheetByName(GEB_AUTH.sessions).getRange(session.rowIndex,5).setValue(new Date().toISOString());
  return {ok:true};
}

function authBook_() {
  const book=getBook_();
  [GEB_AUTH.accounts,GEB_AUTH.challenges,GEB_AUTH.sessions].forEach(function(name) {
    if(!book.getSheetByName(name)) throw new Error('Execute authInitPoc uma única vez antes do teste.');
  });
  return book;
}
function authEmail_(input) {
  const email=String(input||'').trim().toLowerCase();
  if(email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('E-mail inválido.');
  return email;
}
function authAllowPilot_(email) {
  const admin=String(PropertiesService.getScriptProperties().getProperty(GEB_POC.adminKey)||'').toLowerCase();
  if(!admin || email!==admin)throw new Error('Piloto privado: use apenas o e-mail do administrador da POC.');
}
function authHash_(value) {
  const secret=PropertiesService.getScriptProperties().getProperty(GEB_AUTH.secretKey);
  if(!secret)throw new Error('O módulo não foi inicializado.');
  const bytes=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(value)+'|'+secret,Utilities.Charset.UTF_8);
  return bytes.map(function(b){return ('0'+(b<0?b+256:b).toString(16)).slice(-2);}).join('');
}
function authSame_(a,b) {
  if(a.length!==b.length)return false;
  let mismatch=0;
  for(let i=0;i<a.length;i++)mismatch|=a.charCodeAt(i)^b.charCodeAt(i);
  return mismatch===0;
}
function authSession_(book,token) {
  const raw=String(token||'');
  if(!/^[a-f0-9]{64}$/.test(raw))throw new Error('Sessão inválida. Entre novamente.');
  const key=authHash_('session|'+raw);
  const rows=book.getSheetByName(GEB_AUTH.sessions).getDataRange().getValues();
  for(let i=rows.length-1;i>0;i--){
    const row=rows[i];
    if(authSame_(String(row[2]),key)){
      if(row[4] || Date.now()>new Date(row[3]).getTime())throw new Error('Sessão expirada. Entre novamente.');
      return {accountId:String(row[1]),rowIndex:i+1};
    }
  }
  throw new Error('Sessão não encontrada. Entre novamente.');
}
function authAccount_(book,accountId) {
  const rows=book.getSheetByName(GEB_AUTH.accounts).getDataRange().getValues();
  for(let i=1;i<rows.length;i++){
    const r=rows[i];
    if(String(r[0])===accountId){
      const birth=r[8] instanceof Date?Utilities.formatDate(r[8],'America/Sao_Paulo','yyyy-MM-dd'):String(r[8]||'');
      const account={email:String(r[1]),fullName:String(r[3]||''),ddi:String(r[4]||''),ddd:String(r[5]||''),number:String(r[6]||''),whatsapp:String(r[7]||''),birthDate:birth,birthdayOptIn:String(r[9])==='true'};
      account.profileComplete=!!(account.fullName&&account.ddi&&account.ddd&&account.number&&account.birthDate);
      return account;
    }
  }
  throw new Error('Conta não encontrada.');
}
function authBirth_(birth) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(birth))throw new Error('Informe a data de nascimento completa.');
  const parts=birth.split('-').map(Number);
  const d=new Date(Date.UTC(parts[0],parts[1]-1,parts[2]));
  if(d.getUTCFullYear()!==parts[0]||d.getUTCMonth()!==parts[1]-1||d.getUTCDate()!==parts[2]||
     d.getTime()>Date.now()||parts[0]<1900)throw new Error('Data de nascimento inválida.');
  return birth;
}