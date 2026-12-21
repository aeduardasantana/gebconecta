# GEB Conecta

O portal oficial permanece em https://agenzap.compassrosesystems.com.br/ e oferece dois aplicativos: AgenZap e ChatGEB.

## ChatGEB: jornada em uso
- **Conversar sem login:** qualquer pessoa acessa a conversa de atendimento geral, envia mensagens e as consulta enquanto a sessão de visitante estiver disponível.
- **Entrar com Google:** após configurar o Client ID OAuth público da origem https://agenzap.compassrosesystems.com.br, o usuário entra pela própria conta Google e mantém o histórico vinculado à conta.
- **Equipe:** uma conta Google autorizada no arquivo google-config.php pode ler as conversas do atendimento geral e responder pela Caixa de atendimento.
- **Somente duas opções:** não existe entrada por código de e-mail na interface, e os endpoints de OTP antigos respondem 410.

## Segurança e limitações
- O serviço de chat público utiliza PHP e SQLite no diretório privado da Locaweb, fora do document root, com validação de sessão, CSRF, limites de mensagens, identificadores de conversa e verificação da assinatura Google (JWT, nonce, issuer, audience, expiração).
- O Client ID OAuth Web já foi configurado em chatgeb/google-config.php; as contas e permissões seguem sujeitas à validação real do Google e do domínio.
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

## Autenticação Google
O Client ID OAuth Web foi configurado. A caixa de atendimento já foi validada visualmente com uma mensagem do visitante e uma resposta da equipe. Não é necessário criar outro Client ID ou reexecutar os scripts do laboratório.

## Identificação opcional de visitantes (entrega 18/12/2026)
A conversa começa sem cadastro, identificada para o próprio visitante como **Anônimo**. Na primeira abertura aparece um convite, que pode ser ignorado, para informar nome/apelido, e-mail e telefone. Esses campos são opcionais, podem ser alterados ou apagados no chat, **não verificam a identidade e não vinculam contas Google**.

O painel de atendimento autorizado mostra **Visitante #A1B2C3** (código ilustrativo derivado do ID aleatório da conversa), nome declarado, e-mail e telefone não verificados, e uma indicação aproximada do dispositivo (**Dispositivo móvel** ou **Computador**) com base no navegador, nunca no IP como identificador pessoal. Os dados declarados e a categoria de dispositivo são armazenados no **SQLite privado da Locaweb**, sem alteração nas planilhas do Drive ou no Apps Script. A migração para Apps Script/Sheets/Drive precisa de arquitetura própria e **não foi executada**.

Códigos integrais da entrega, com as mudanças feitas diretamente no código e sem precisar copiar manualmente para a Locaweb:
- [28 — interface index.html](https://docs.google.com/document/d/1BDNr8sD969LdNnGgcpu_YBTtfnPZ9seNrEsqvY0OJro/edit)
- [29 — backend chat-functions.php](https://docs.google.com/document/d/1YMxqoYrrYSuGrPGBEdA0iuEHi_abCJ-1_1lZKIj5fSk/edit)
- [30 — roteamento api.php](https://docs.google.com/document/d/16r3W0eNP966_Nw0atHe3a6er-HDzjvXnS5ejlzvSau0/edit)

## Notificações e som (entrega 21/12/2026)
- Aviso visual por nova mensagem na interface, com destaque e ação para dispensar.
- Som original gerado pela Web Audio API **somente após o usuário tocar em “Ativar avisos e som”**; áudio automático é bloqueado pelos navegadores.
- Para notificações com o aplicativo fechado: service worker exclusivo `chatgeb/sw.js`, manifesto PWA `chatgeb/manifest.webmanifest` e backend Web Push `chatgeb/push.php`. É preciso permissão expressa e inscrição individual do dispositivo.
- O backend PHP cria chaves VAPID no diretório privado da hospedagem, valida os endereços dos serviços Push por lista de permissão, mantém assinaturas no SQLite privado e dispara avisos genéricos sem conteúdo das conversas. Requer saída HTTPS do servidor para serviços Push e OpenSSL. Não existe contrato de serviço pago adicional neste código.
- No navegador com o chat aberto, a interface consulta novas mensagens aproximadamente a cada 9 segundos, inclusive na Caixa de atendimento, e exibe aviso visual. Quando permitido, há um aviso sonoro; o som de notificações fora do navegador depende das configurações do sistema operacional.
- O uso de Web Push no iPhone depende de um aplicativo web adicionado à tela inicial e de uma versão compatível do iOS. Outros dispositivos podem impor restrições, incluindo navegação privada.
- A execução do GitHub Actions confirma apenas **publicação FTP**; é preciso homologar as notificações recebidas, o som e as permissões no navegador e no servidor reais.

### Código atual de avisos no Google Docs
- [31 — Push PHP](https://docs.google.com/document/d/1K-K2HCHMGQpn8AJ3PP-v5Q9eIN4BMOiWEQWRMZo6Gso/edit)
- [32 — Worker de notificações](https://docs.google.com/document/d/1Vv-yijs7bwTi5ZbBaAeigjFXy0iswmg9jf57X_JYI48/edit)
- [33 — Manifesto](https://docs.google.com/document/d/1NZjIHo61mrQPmBakjR5oVi0gnVC8HhzMDg5FXVeSrdk/edit)
- [34 — Ícone SVG](https://docs.google.com/document/d/1CKltIb00L9rXaXO2jRtA84OS70KBTTdLFAgLNVXgiXU/edit)
- [35 — Interface com alertas](https://docs.google.com/document/d/19Sbc3ep5ib5j8E_G7RP9Ft-RM8IDqL7txrA-sGJVd4E/edit)
- [36 — API integrada](https://docs.google.com/document/d/1-B44dp44oZlpRMGM9WmKbzKg1UowsVR5AaqD88xFJJo/edit)
- [37 — Conversas com disparos](https://docs.google.com/document/d/1ekEYgcsIlnY3ZBlU46syvhPMq8Egzu4Dr9QrdX3y_SU/edit)
