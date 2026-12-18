/** GEB CONECTA — PROVA DE CONCEITO PRIVADA | Não publicar para clientes reais. */
const GEB_POC = Object.freeze({
  folderId: '1C-VHeF5sSup9JN000BfuZYBPbqBoLj_8',
  sheetKey: 'GEB_POC_SHEET_ID',
  adminKey: 'GEB_POC_ADMIN_EMAIL',
  tabs: {
    channels: ['id', 'name', 'alias'],
    customers: ['id', 'name', 'fictitious'],
    conversations: ['id', 'customer_id', 'channel_id', 'created_at'],
    messages: ['id', 'conversation_id', 'author_type', 'public_sender', 'body', 'created_at', 'source_job_id'],
    jobs: ['id', 'conversation_id', 'body', 'send_at_utc', 'status', 'created_at', 'processed_at', 'error']
  }
});

/** Execute uma única vez pelo editor em novo projeto Apps Script standalone. */
function setupPoc() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty(GEB_POC.sheetKey)) {
    throw new Error('POC já configurada. Não criar planilha duplicada.');
  }
  const email = String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
  if (!email) throw new Error('Conta Google executora não identificada. Não configurar.');
  const spreadsheet = SpreadsheetApp.create('GEB Conecta — POC PRIVADA | Dados fictícios');
  Object.keys(GEB_POC.tabs).forEach(name => {
    const sheet = name === 'channels' ? spreadsheet.getSheets()[0].setName(name) : spreadsheet.insertSheet(name);
    sheet.appendRow(GEB_POC.tabs[name]);
    sheet.setFrozenRows(1);
  });
  const now = new Date().toISOString();
  writeRows_(spreadsheet.getSheetByName('channels'), [
    ['educacao', 'GEB Educação', 'Atendimento GEB Educação'],
    ['empresarial', 'GEB Empresarial', 'Atendimento GEB Empresarial'],
    ['eduarda', 'Eduarda Bispo', 'Eduarda Bispo']
  ]);
  writeRows_(spreadsheet.getSheetByName('customers'), [
    ['alfa', 'Cliente Alfa (FICTÍCIO)', 'SIM'],
    ['beta', 'Cliente Beta (FICTÍCIO)', 'SIM']
  ]);
  writeRows_(spreadsheet.getSheetByName('conversations'), [
    ['conv-alfa-edu', 'alfa', 'educacao', now],
    ['conv-alfa-pessoal', 'alfa', 'eduarda', now],
    ['conv-beta-edu', 'beta', 'educacao', now],
    ['conv-beta-emp', 'beta', 'empresarial', now]
  ]);
  writeRows_(spreadsheet.getSheetByName('messages'), [
    [Utilities.getUuid(), 'conv-alfa-edu', 'cliente-simulado', 'Cliente Alfa (simulação)', 'Olá! Gostaria de informações sobre cursos.', now, ''],
    [Utilities.getUuid(), 'conv-alfa-pessoal', 'cliente-simulado', 'Cliente Alfa (simulação)', 'Olá, Eduarda. Preciso conversar sobre agendamento.', now, '']
  ]);
  SpreadsheetApp.flush();
  try {
    DriveApp.getFileById(spreadsheet.getId()).moveTo(DriveApp.getFolderById(GEB_POC.folderId));
  } catch (e) {
    Logger.log('A planilha foi criada, mas não foi movida automaticamente: ' + e);
  }
  props.setProperties({ [GEB_POC.sheetKey]: spreadsheet.getId(), [GEB_POC.adminKey]: email });
  Logger.log('POC configurada. Planilha: ' + spreadsheet.getUrl());
  return { spreadsheetUrl: spreadsheet.getUrl(), adminEmail: email };
}

function doGet(e) {
  requireAdmin_();
  const page = e && e.parameter && e.parameter.view === 'acesso' ? 'Access' : 'Index';
  return HtmlService.createHtmlOutputFromFile(page)
    .setTitle(page === 'Access' ? 'ChatGEB | Acesso privado por e-mail' : 'GEB Conecta | POC privada')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Chamadas do HTML Service: somente o editor administrador autenticado. */
function getPocState() {
  requireAdmin_();
  const book = getBook_();
  const channels = readObjects_(book, 'channels');
  const customers = readObjects_(book, 'customers');
  const conversations = readObjects_(book, 'conversations');
  const messages = readObjects_(book, 'messages').sort((a,b) => String(a.created_at).localeCompare(String(b.created_at)));
  const jobs = readObjects_(book, 'jobs');
  return {channels, customers, conversations, messages, jobs, now: new Date().toISOString()};
}

function sendPocMessage(conversationId, body, authorType) {
  requireAdmin_();
  const c = getConversation_(conversationId);
  const cleaned = validateBody_(body);
  const type = authorType === 'cliente-simulado' ? 'cliente-simulado' : 'operadora';
  const channel = readObjects_(getBook_(), 'channels').find(x => x.id === c.channel_id);
  const customer = readObjects_(getBook_(), 'customers').find(x => x.id === c.customer_id);
  const publicSender = type === 'operadora' ? channel.alias : customer.name + ' (simulação)';
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    getBook_().getSheetByName('messages').appendRow([
      Utilities.getUuid(), c.id, type, publicSender, cleaned, new Date().toISOString(), ''
    ]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return getPocState();
}

/**
 * Cria um contato exclusivamente fictício para o laboratório privado.
 * O ID é estável e a ficha será o ponto de entrada para múltiplos canais.
 * Não inserir pessoas, telefones nem informações clínicas reais.
 */
function addPocContact(displayName) {
  requireAdmin_();
  const typed = String(displayName || '').trim().replace(/\s+/g, ' ');
  if (!typed || typed.length > 60 || /[@\r\n]/.test(typed) || /\d{6,}/.test(typed)) {
    throw new Error('Use apenas um nome de exemplo fictício, com até 60 caracteres, sem contato real.');
  }
  const safeName = 'Teste — ' + typed.replace(/\(FICTÍCIO\)/gi, '').trim() + ' (FICTÍCIO)';
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let customerId;
  try {
    const book = getBook_();
    customerId = Utilities.getUuid();
    book.getSheetByName('customers').appendRow([customerId, safeName, 'SIM']);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return {customerId, state:getPocState()};
}

/**
 * POC: iniciar contato com cliente fictício a partir de qualquer perfil.
 * Uma conversa por par cliente/canal; se já existe, reutiliza histórico.
 * Não envia Push e não cria contas de clientes reais.
 */
function startPocConversation(customerId, channelId, firstMessage) {
  requireAdmin_();
  const body = validateBody_(firstMessage);
  const book = getBook_();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let conversationId;
  let created = false;
  try {
    const customers = readObjects_(book, 'customers');
    const customer = customers.find(c => c.id === String(customerId));
    if (!customer || customer.fictitious !== 'SIM') {
      throw new Error('Destinatário não autorizado: somente clientes fictícios da POC.');
    }
    const channels = readObjects_(book, 'channels');
    const channel = channels.find(c => c.id === String(channelId));
    if (!channel) throw new Error('Perfil remetente não encontrado.');
    const existing = readObjects_(book, 'conversations').find(
      c => c.customer_id === customer.id && c.channel_id === channel.id
    );
    if (existing) {
      conversationId = existing.id;
    } else {
      conversationId = Utilities.getUuid();
      book.getSheetByName('conversations').appendRow([
        conversationId, customer.id, channel.id, new Date().toISOString()
      ]);
      created = true;
    }
    book.getSheetByName('messages').appendRow([
      Utilities.getUuid(), conversationId, 'operadora', channel.alias,
      body, new Date().toISOString(), ''
    ]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return {conversationId, created, state: getPocState()};
}

function schedulePocMessage(conversationId, body, whenIso) {
  requireAdmin_();
  const c = getConversation_(conversationId);
  const cleaned = validateBody_(body);
  const due = new Date(String(whenIso || ''));
  if (!Number.isFinite(due.getTime()) || due.getTime() <= Date.now()) {
    throw new Error('A data e o horário devem estar no futuro.');
  }
  if (due.getTime() > Date.now() + 366 * 86400000) {
    throw new Error('Agendamento limitado a 366 dias na POC.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let id;
  try {
    id = Utilities.getUuid();
    getBook_().getSheetByName('jobs').appendRow([
      id, c.id, cleaned, due.toISOString(), 'scheduled', new Date().toISOString(), '', ''
    ]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return {id, status:'scheduled', sendAtUtc:due.toISOString()};
}

function cancelPocMessage(jobId) {
  requireAdmin_();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = getBook_().getSheetByName('jobs');
    const data = s.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(jobId)) {
        if (data[i][4] !== 'scheduled') throw new Error('O envio já foi processado ou cancelado.');
        s.getRange(i+1,5).setValue('cancelled');
        s.getRange(i+1,7).setValue(new Date().toISOString());
        SpreadsheetApp.flush();
        return {status:'cancelled'};
      }
    }
    throw new Error('Agendamento não encontrado.');
  } finally { lock.releaseLock(); }
}

/** Deve ser chamado por gatilho instalável: funciona sem navegador aberto. */
function processScheduledMessages() {
  const book = getBook_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return {skipped:'locked'};
  const result = {due:0, sent:0, repaired:0, errors:0};
  try {
    const jobs = book.getSheetByName('jobs');
    const msgs = book.getSheetByName('messages');
    const rows = jobs.getDataRange().getValues();
    const existing = new Set(readObjects_(book,'messages').map(x => String(x.source_job_id)).filter(Boolean));
    const convs = new Map(readObjects_(book,'conversations').map(x=>[x.id,x]));
    const channels = new Map(readObjects_(book,'channels').map(x=>[x.id,x]));
    const now = Date.now();
    for (let i=1; i<rows.length; i++) {
      const row = rows[i];
      if (String(row[4]) !== 'scheduled') continue;
      const due = new Date(String(row[3])).getTime();
      if (!Number.isFinite(due) || due>now) continue;
      result.due++;
      const jobId = String(row[0]);
      try {
        if (existing.has(jobId)) {
          result.repaired++;
        } else {
          const conv = convs.get(String(row[1]));
          if (!conv) throw new Error('Conversa inválida');
          const channel = channels.get(conv.channel_id);
          if (!channel) throw new Error('Canal inválido');
          msgs.appendRow([Utilities.getUuid(), conv.id, 'agendado', channel.alias, String(row[2]), new Date().toISOString(), jobId]);
          SpreadsheetApp.flush();
          existing.add(jobId);
          result.sent++;
        }
        jobs.getRange(i+1, 5).setValue('sent');
        jobs.getRange(i+1, 7).setValue(new Date().toISOString());
        jobs.getRange(i+1, 8).clearContent();
      } catch(e) {
        result.errors++;
        jobs.getRange(i+1,8).setValue(String(e).slice(0,350));
      }
    }
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  Logger.log(JSON.stringify(result));
  return result;
}

function installPocTrigger() {
  requireAdmin_();
  const name='processScheduledMessages';
  const found = ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()===name);
  if (!found) ScriptApp.newTrigger(name).timeBased().everyMinutes(1).create();
  return {installed:true, interval:'aproximadamente a cada minuto, sujeito a quotas'};
}
function removePocTrigger() {
  requireAdmin_();
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='processScheduledMessages').forEach(t=>ScriptApp.deleteTrigger(t));
  return {installed:false};
}

function requireAdmin_() {
  const expected=PropertiesService.getScriptProperties().getProperty(GEB_POC.adminKey);
  const active=String(Session.getActiveUser().getEmail()||'').trim().toLowerCase();
  if (!expected || !active || active!==expected.toLowerCase()) {
    throw new Error('POC restrita ao editor administrador. Não disponibilize este projeto ao público.');
  }
}
function getBook_() {
  const id=PropertiesService.getScriptProperties().getProperty(GEB_POC.sheetKey);
  if (!id) throw new Error('Execute setupPoc pelo editor.');
  return SpreadsheetApp.openById(id);
}
function readObjects_(book, tab) {
  const values=book.getSheetByName(tab).getDataRange().getValues();
  const headers=values.shift().map(String);
  return values.filter(r=>r.some(v=>v!=='' )).map(r=>{
    const row={};
    headers.forEach((h,i)=>row[h]=r[i] instanceof Date ? r[i].toISOString() : String(r[i]??''));
    return row;
  });
}
function writeRows_(sheet,rows) {
  if (rows.length) sheet.getRange(2,1,rows.length,rows[0].length).setValues(rows);
}
function getConversation_(id) {
  const c = readObjects_(getBook_(),'conversations').find(x=>x.id===String(id));
  if (!c) throw new Error('Conversa de teste não encontrada.');
  return c;
}
function validateBody_(v) {
  const text=String(v||'').trim();
  if (!text || text.length>2000) throw new Error('Mensagem obrigatória; máximo 2000 caracteres.');
  return text;
}
