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

## Atendimento multicanal (21/12/2026)

O ChatGEB passou a ser uma única central para seis áreas, cada uma com histórico próprio e link de entrada direto. A escolha de área é obrigatória na interface atual; não é necessário cadastro para conversar. O login Google segue disponível; somente a conta administrativa autorizada tem acesso à Caixa de atendimento, com filtro por área. O botão de administração também aparece na entrada após a autenticação.

| Área | Link direto |
| --- | --- |
| GEB Saúde | https://agenzap.compassrosesystems.com.br/chatgeb/?canal=saude |
| GEB Educação | https://agenzap.compassrosesystems.com.br/chatgeb/?canal=educacao |
| GEB Empresarial | https://agenzap.compassrosesystems.com.br/chatgeb/?canal=empresarial |
| GEB Inclusão | https://agenzap.compassrosesystems.com.br/chatgeb/?canal=inclusao |
| GEB Tecnologia | https://agenzap.compassrosesystems.com.br/chatgeb/?canal=tecnologia |
| Eduarda Bispo | https://agenzap.compassrosesystems.com.br/chatgeb/?canal=eduarda |

O roteamento é baseado no parâmetro `canal`, validado no servidor. Cada canal recebe sua própria conversa por visitante ou conta Google; o histórico anterior de `institucional` permanece disponível no filtro da administração. Não há compartilhamento automático das conversas entre canais.

A identificação do remetente passou de "Pessoa em atendimento" para **Anônimo** ou o nome declarado voluntariamente pelo visitante. Para a administração, continua **Visitante #XXXXXX** com canal, contatos não verificados e tipo de dispositivo. O aviso de privacidade agora explica que a mensagem será direcionada à área escolhida e lida pelo atendimento autorizado; somente alerta contra envio de senhas e códigos.

Os avisos visuais foram reforçados com **efeito de pulsação de alto contraste** ao chegar uma nova mensagem e indicador pulsante no botão da Caixa de atendimento. A animação é desativada quando o dispositivo pede redução de movimentos. O som continua opt-in.

**Artigos do Blog GEB:** o rodapé consulta o catálogo público `https://blog.grupoeduardabispo.com.br/conteudo/indices/catalogo-integral.js`. Ao selecionar um canal, mostra até quatro artigos publicados na data mais recente da editoria correspondente; "Eduarda Bispo" usa Desenvolvimento. Sem canal selecionado, exibe a última data do catálogo inteiro. Se o arquivo não estiver acessível, exibe somente o link para o Blog GEB, sem inventar artigos. Os links são validados para o domínio oficial.

**Limite atual:** estes endereços já funcionam como destinos do ChatGEB, mas a substituição dos links de WhatsApp em todos os sites externos do grupo é uma tarefa separada e não foi aplicada automaticamente a outros repositórios. O ChatGEB público continua armazenando mensagens na área privada SQLite da Locaweb, e não no Google Drive/Apps Script.

### Código atualizado no Google Docs
- [39 — Interface por canal e artigos](https://docs.google.com/document/d/1joULq4Ohslu0I_v5OGawcLkpoSwVVBiYh0nxMKzETLk/edit)
- [40 — Backend isolado por canal](https://docs.google.com/document/d/1_snUiq3lJjyatB5qwAF8T_zHSQ_UxvROsOy6069_Opo/edit)
- [41 — Rotas da API](https://docs.google.com/document/d/1S-hFsqVew9qnOjFcivgkDHJHfip5XVzkuFmnqai7nWU/edit)

**Verificação:** commit `135768b74a20752f45e072a7be214673b25e69b8`. GitHub Actions `50890970163`, concluído com sucesso no FTP; envio por HTTP e carregamento real do feed do blog precisam ser verificados no navegador.

## Assinatura sonora original e chamadas Google Meet (21/12/2026)

- O ChatGEB agora possui **um toque de quatro notas criado especificamente para o projeto** por Web Audio. O botão "Ouvir toque" permite reproduzir a assinatura sem solicitar acesso a notificações. Os avisos automáticos só tocam quando ativados e liberados pelo navegador; push com o app fechado usa os recursos de notificação do sistema operacional.
- Em cada canal e conversa, o cliente pode clicar em **Solicitar videochamada**; a solicitação chega à caixa da conta administrativa e pode ser aceita com um **link de reunião Google Meet real** ou recusada. O link fica vinculado ao ID da conversa e só é exposto ao solicitante após o aceite.
- Os estados da solicitação (pendente, aceito, recusado, cancelado), as datas e o link ficam em tabela `chat_meet_requests` na base privada SQLite da Locaweb. O backend valida domínio e formato do link; não existem URL ou salas fictícias.
- **Não há criação automática de salas Meet**, integração OAuth adicional nem compra de serviço. Quem atender deverá criar uma reunião no Meet e colar seu link ao aceitar. Links antigos podem expirar: reutilização não equivale a permanência garantida.
- A notificação do pedido e do aceite aproveita o sistema de avisos Web Push existente; o texto da notificação não contém o conteúdo da conversa nem o link Meet.
- O workflow agora executa `php -l` para os módulos públicos e verifica a sintaxe JS do ChatGEB antes de publicar. A implantação FTP confirmou o envio dos arquivos e a execução dos testes de sintaxe; **a operação em navegador real e o recebimento de push em segundo plano ainda precisam de homologação**.

### Novos códigos em Google Docs
- [43 — Frontend com assinatura sonora e Meet](https://docs.google.com/document/d/1N4HyZ5wjg7MSJZ6-cl_pBWaRb84RCjdDkX_n8l_Jxho/edit)
- [44 — API com rotas de Meet](https://docs.google.com/document/d/1Zk6B52kcKKXaPySO0zHG85iGXjh5e30tWDU6h5savrk/edit)
- [45 — Backend das conversas com pedidos Meet](https://docs.google.com/document/d/1YWpDOswg_EIzmUeWcjb8ejtH904lCV_INCU9A1gx2Tg/edit)
- [46 — Módulo de solicitações Meet](https://docs.google.com/document/d/12ZwCVquF4aRBtw61hkasfrGoi07TNyOdZkKPD1xLGk0/edit)
- [47 — Guia de testes](https://docs.google.com/document/d/1kR2n2FXCKC9UrxiMI2A4olXZMcNVOI-nEC7ePQgU26g/edit)

**Última execução validada:** [GitHub Actions 50892704111](https://github.com/aeduardasantana/gebconecta/actions/runs/50892704111), deploy FTP success.

## Acesso de clientes separado da administração e novo ícone (21/12/2026)

**Atendimento público para os clientes:** https://agenzap.compassrosesystems.com.br/chatgeb/
- Cliente escolhe o braço do GEB e pode conversar sem cadastro ou entrar usando sua própria conta Google.
- O cliente não vê a entrada, os botões de administração ou instruções para funcionários. As opções de visitante e Google nessa tela são ambas para clientes.
- A autorização no backend permanece obrigatória: saber a URL administrativa nunca concede acesso às conversas.

**Acesso da administração:** https://agenzap.compassrosesystems.com.br/chatgeb/equipe/
- Página com identidade própria e Google Sign-In, distinta da jornada do cliente.
- Após autenticação e confirmação de `isAdmin` pelo servidor, encaminha à Caixa de atendimento `/chatgeb/?acesso=equipe#equipe`. A conta não autorizada não consegue abrir a caixa.
- A conta Google já autorizada mantém o acesso a todas as áreas. Não há novo aplicativo OAuth nem custo adicional.

**Ícone da instalação:** `chatgeb/icon-digital.svg` agora mostra a **digital oficial do GEB dentro de um balão de conversa**. Foi utilizado diretamente o ativo da identidade institucional `LOGO GEB -INSTITUCIONAL.png`, sem redesenhar a digital. A imagem original está embutida no SVG com enquadramento, sem depender de arquivos externos; `manifest.webmanifest`, favicon do site e notificação foram atualizados para a nova URL de ícone. O ícone antigo foi preservado para compatibilidade com instalações anteriores.

**Atenção à atualização de PWAs existentes:** O Chrome pode manter o ícone antigo de um aplicativo já instalado. Nesses casos, pode ser necessário remover e reinstalar o app, **sem marcar opções que excluam dados do site**. A reinstalação pode exigir nova autorização do usuário para notificações e nova sessão, conforme o navegador.

**Códigos 43 e 46:** já integrados ao GitHub e publicados anteriormente. Não copiar para Apps Script, Drive de execução nem Locaweb. Os documentos do Google Drive são apenas fonte de referência.

Códigos atualizados para consulta no Drive:
- [50 — Página administrativa dedicada](https://docs.google.com/document/d/1HuD0ZHmrFuWhA1eVfQ8SRAhVNIREUrCoW1FNrQgP6iU/edit)
- [51 — Interface de atendimento atual](https://docs.google.com/document/d/14RvJafq_epZ0y9tsQYPChXW2g5vdubGUrR_4S5Mu4sE/edit)

## Ajustes de entrada e ícone compacto (21/12/2026)

- Texto principal aprovado: **“Selecione a área desejada para iniciar seu atendimento.”**
- Removida a explicação técnica “O mesmo ChatGEB atende diferentes áreas, com conversas separadas para cada uma.”
- A entrada com Google agora informa apenas: **“Entre com sua conta Google para acessar seu histórico de conversas.”**
- Na versão mobile, a primeira dobra prioriza o título “Como podemos ajudar?”, o seletor de área com borda ocre e os dois acessos do cliente, reduzindo textos auxiliares, espaços e alturas de cartões sem reduzir a área de toque.
- Novo ícone PWA: `chatgeb/icon-geb.svg`, com **GEB em letras de alto contraste dentro de um balão de conversa**. Substitui o ícone com digital no favicon, no manifesto de instalação, nas notificações e na tela de administração. O antigo SVG com digital permanece no repositório apenas como histórico e para instalações legadas.
- Código atualizado disponível no [Google Docs — 52](https://docs.google.com/document/d/11jJ7uYe784UcKVckojzHNLiFGLKBV5VDVaoZJeqQgks/edit). Nenhuma cópia manual no Apps Script é necessária.
- GitHub commit de implementação: `9b5bc16ebdbe51cd5134591e25e6966d2618009e`. A publicação depende da conclusão do workflow FTP. Usuários com aplicativo já instalado podem precisar atualizar o ícone mediante reinstalação, sem apagar os dados do site.

## Separação dos projetos: AgenZap e ChatGEB — 21/12/2026

A partir desta data, **o ChatGEB tem repositório independente**: [aeduardasantana/ChatGEB](https://github.com/aeduardasantana/ChatGEB).

- **AgenZap e home atual:** permanecem neste repositório e na pasta pública atual `public_html/agenzap/`, sem mudança de URL ou de seus arquivos.
- **ChatGEB novo:** o repositório independente publica em `public_html/chatgeb/`, vinculado ao subdomínio `chatgeb.compassrosesystems.com.br`.
- **ChatGEB legado:** os arquivos antigos `chatgeb/` neste repositório e na antiga hospedagem foram **preservados temporariamente**, para não interromper atendimentos em andamento. Não criar novas funcionalidades nessa cópia. Não excluir arquivos ou banco antes de homologar o subdomínio.
- A nova aplicação adapta o cookie de sessão à raiz do subdomínio e referencia o mesmo local de banco privado, quando as duas pastas pertencem à mesma conta de hospedagem.
- A instalação PWA, as permissões Push e sessões anônimas pertencem à origem anterior: um novo domínio não transfere esses estados automaticamente. O histórico persistido em banco não deve ser apagado; acesso de visitantes anônimos à sessão anterior pode requerer migração adicional.
- **Ainda faltam:** ativação/HTTPS do subdomínio no painel Locaweb, origem JavaScript `https://chatgeb.compassrosesystems.com.br` no OAuth Google, homologação real do login, conversas, Meet, notificações e redirecionamentos. Somente então atualizar o link ChatGEB na home antiga e descontinuar a rota legada.

**Não editar as credenciais FTP em arquivos:** secrets do GitHub `HOST`, `USER`, `PASS`.
