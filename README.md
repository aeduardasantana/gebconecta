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
Este repositório **não possui workflow de implantação automática** na branch principal. A criação da home no GitHub **não a publica automaticamente** na Locaweb nem ativa o ChatGEB. Antes de publicar o chat real, será obrigatório homologar autenticação por código de e-mail, sessão de visitante, cadastro e autorizações por conversa.

O AgenZap anterior permanece integralmente recuperável no branch [`archive/agenzap-antes-geb-conecta`](https://github.com/aeduardasantana/gebconecta/tree/archive/agenzap-antes-geb-conecta), inclusive as configurações históricas de FTP. O código reorganizado neste repositório não modifica os arquivos já existentes no servidor nem dados locais armazenados nos navegadores.
