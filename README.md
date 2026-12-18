# GEB Conecta

O portal oficial permanece em https://agenzap.compassrosesystems.com.br/ e oferece dois aplicativos: AgenZap e ChatGEB.

## ChatGEB: jornada em uso
- **Conversar sem login:** qualquer pessoa acessa a conversa de atendimento geral, envia mensagens e as consulta enquanto a sessão de visitante estiver disponível.
- **Entrar com Google:** após configurar o Client ID OAuth público da origem https://agenzap.compassrosesystems.com.br, o usuário entra pela própria conta Google e mantém o histórico vinculado à conta.
- **Equipe:** uma conta Google autorizada no arquivo google-config.php pode ler as conversas do atendimento geral e responder pela Caixa de atendimento.
- **Somente duas opções:** não existe entrada por código de e-mail na interface, e os endpoints de OTP antigos respondem 410.

## Segurança e limitações
- O serviço de chat público utiliza PHP e SQLite no diretório privado da Locaweb, fora do document root, com validação de sessão, CSRF, limites de mensagens, identificadores de conversa e verificação da assinatura Google (JWT, nonce, issuer, audience, expiração).
- O Client ID não é uma senha; o acesso Google **não funcionará** até que um Client ID válido seja informado em chatgeb/google-config.php e autorizado no Google Cloud.
- O chat de visitante é funcional na programação, mas depende da hospedagem ter PHP 8.1+, PDO SQLite, HTTPS e diretório privado gravável. A publicação FTP não valida a execução HTTP/PHP.
- O acesso de visitante é temporário; uma aba ou navegador diferente não deve ler as conversas privadas da outra sessão.
- O Apps Script, os dados fictícios do Sheets e quaisquer dados clínicos estão separados. O chat público é apenas de atendimento geral, sem IA nem conexão automática aos outros canais.
- O VLibras permanece nas páginas.

## Códigos e orientações no Google Docs (fonte para instalação e revisão)
- [23 — api.php](https://docs.google.com/document/d/1biTJhDgywjTV4JGVkjN6O99eN_qv506a3-u4SQ5QcWQ/edit)
- [24 — index.html COMPLETO](https://docs.google.com/document/d/14pTyJXkj8IU8TE2UvznmvrVqeeb6VMIDzEsSL5xE7Mc/edit)
- [25 — chat-functions.php](https://docs.google.com/document/d/18sVJH_vhNfZmou1y2blk2nCDUKMMI0SQYE-niJqT-QI/edit)
- [26 — google-config.php](https://docs.google.com/document/d/10odPhxBSDQt7Qbu2Kr68pXwxs0cDHTewVc-0RG9VcQw/edit)
- [27 — Guia e testes](https://docs.google.com/document/d/1DlGLUNEwdyFl6QCd6Bs5J63ixUfPBK-QlqLrcNNf3Ho/edit)

## Implantação
O workflow .github/workflows/deploy.yml realiza publicação FTP dos arquivos públicos do portal na pasta histórica ./public_html/agenzap/. O código-fonte antigo do AgenZap fica preservado no branch archive/agenzap-antes-geb-conecta. **Não executar setupPoc novamente no Apps Script.**

## Configuração pendente
No Google Cloud Console, cadastrar cliente OAuth do tipo Aplicativo Web com origem JavaScript autorizada https://agenzap.compassrosesystems.com.br, copiar o **Client ID**, e informar em chatgeb/google-config.php, sem segredo nem senha. Depois, publicar e testar a opção Google e o chat visitante no navegador.
