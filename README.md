# GEB Conecta

Portal de acesso a duas soluções do Grupo Eduarda Bispo.

## Página inicial
- [AgenZap](./agenzap/) — versão preservada do aplicativo de campanhas WhatsApp, com interface estática empacotada e código-fonte em `agenzap/src`.
- [ChatGEB](./chatgeb/) — prévia pública responsiva do futuro aplicativo de conversas, com acesso por e-mail e visitante **ainda sem backend de autenticação**.

O arquivo `index.html` na raiz mostra **exatamente dois botões: AgenZap e ChatGEB**, e aponta para as respectivas pastas. Os links são relativos, podendo ser servidos por um mesmo diretório HTTP com HTTPS.

## Desenvolvimento
- `agenzap/src/` — código-fonte do AgenZap; `agenzap/assets/` — bundle estático anteriormente gerado. A versão compilada pode não incorporar todas as últimas mudanças do código-fonte até ser reconstruída/testada.
- `chatgeb/index.html` — prévia de entrada do ChatGEB (não envia e-mails nem libera chats reais).
- `apps-script/Code.gs` e `apps-script/Index.html` — POC privada do Google Apps Script, com dados de laboratório e gatilhos. **Não executar `setupPoc` novamente** no projeto configurado; o GitHub não sincroniza com Apps Script automaticamente.
- [Escopo consolidado do ChatGEB](https://docs.google.com/document/d/1gSQ6TMBhCyMjDwaFAs7jafM9fZ8wfqZKBvWSrjGYhHE/edit).

## Segurança e publicação
A branch `main` possui o fluxo `.github/workflows/deploy.yml`, que publica **apenas os arquivos estáticos da home, AgenZap e ChatGEB** na pasta FTP histórica `./public_html/agenzap/` da Locaweb. O domínio escolhido para a home é https://agenzap.compassrosesystems.com.br/. A visibilidade nessa URL dependerá de ela estar configurada na Locaweb para a mesma pasta FTP. O Apps Script e os demais documentos não são implantados no site via FTP. O ChatGEB ainda é uma interface demonstrativa, **sem login público ativo**. Nunca publicar informações clínicas ou endpoints privados sem autenticação e controles de autorização.

O AgenZap anterior permanece integralmente recuperável no branch [`archive/agenzap-antes-geb-conecta`](https://github.com/aeduardasantana/gebconecta/tree/archive/agenzap-antes-geb-conecta), inclusive as configurações históricas de FTP. O workflow substitui o `index.html` da raiz do antigo aplicativo pela nova home e publica a interface antiga em `/agenzap/`, mantendo a mesma origem de domínio **se o mapeamento de hospedagem for o histórico**. Os registros do AgenZap no `localStorage` do navegador não são apagados pelo GitHub/FTP, mas mudam de disponibilidade se o domínio (origem) for alterado. O `sw.js` de raiz neutraliza o cache antigo da home, preservando dados locais.

## Piloto privado: login por código e cadastro

A etapa de autenticação foi programada, mas **ainda não está instalada no projeto Apps Script da mantenedora** e **não deve ser exposta a clientes reais**.

Para instalar no projeto Apps Script já existente, utilizar os **Google Docs de entrega de código** (não copiar do GitHub):

1. [13 — Code.gs atualizado](https://docs.google.com/document/d/1dS5hoP-VsxQoSuJbrS8VT7d2PadwMtOvkwtfcrVCnF4/edit) — substituir apenas o conteúdo do `Code.gs` existente.
2. [16 — Auth.gs](https://docs.google.com/document/d/1jGPamu2uGqWfzomI6H_iUB8Yn4JPH3xZYDwsM2qpST8/edit) — adicionar arquivo de script `Auth`.
3. [17 — Access.html](https://docs.google.com/document/d/1w7lJt_Oi-UAinqZ5GytYYDyMCd0dsNmpZCkxCJLTQBU/edit) — adicionar arquivo HTML `Access`.
4. O `Index.html` administrativo permanece sem alteração.
5. Executar `authInitPoc()` **uma vez** (cria somente três novas abas na planilha existente). **Não executar `setupPoc()` novamente.**
6. Em **Implantar → Gerenciar implantações → Editar → Nova versão**, republicar mantendo acesso restrito ao administrador. Para testar: URL da implantação acrescida de `?view=acesso`.

O piloto permite receber um código temporário **somente no e-mail administrador**, confirmar login, completar/editar nome, WhatsApp com DDI/DDD e nascimento e configurar recebimento de mensagem de aniversário. Ainda **não envia parabéns**, **não conecta o login ao histórico da POC** e **não dá acesso a visitantes externos**. O token de sessão usado na tela é temporário e guardado apenas em `sessionStorage` para teste; o fluxo público exigirá uma sessão segura própria no domínio de produção.
