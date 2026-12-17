# GEB Conecta

Aplicativo próprio de comunicação e relacionamento do Grupo Eduarda Bispo, com contas de clientes, atendimento por canais independentes e painel administrativo unificado.

**Estado:** desenvolvimento e homologação privada. Não liberar para clientes ou pacientes reais.

## Organização

- `public/index.html` — protótipo responsivo da apresentação pública, entrada por e-mail e opção de visitante. É apenas a interface: **não envia código, não cria sessão e não atende visitantes reais**.
- `apps-script/Code.gs` — backend experimental do Google Apps Script, para dados e contatos fictícios, mensagens de teste e agendamentos.
- `apps-script/Index.html` — interface privada de laboratório, para rodar no HTML Service do Apps Script. Não é o aplicativo público.
- [Escopo consolidado no Google Drive](https://docs.google.com/document/d/1gSQ6TMBhCyMjDwaFAs7jafM9fZ8wfqZKBvWSrjGYhHE/edit) — requisitos e decisões funcionais, inclusive acesso por código, visitantes, cadastro, notificações, Google Contatos, Meet e PWA.

## Arquitetura adotada

- **GitHub:** desenvolvimento e versionamento.
- **Google Apps Script:** backend de laboratório e agendamentos por gatilho.
- **Google Sheets e Google Drive:** dados fictícios da POC e documentação.
- **Locaweb:** hospedagem da futura interface, somente após autenticação, permissões e medidas de segurança homologadas.

O projeto Apps Script já criado e a planilha de POC **não são atualizados automaticamente** pelas alterações neste repositório. **Não execute `setupPoc` novamente** na mesma instância, para preservar a base já existente.

## O que falta antes de uso público

Implementar e testar autenticação por código enviado ao e-mail; autorização de acesso a cada conversa e canal; sessões limitadas de visitantes; cadastro único e editável; segregação reforçada dos dados de pacientes; notificações; instalação PWA; e integração segura entre interface pública e backend. O código atual ainda simula clientes: **não remova a verificação de administrador para torná-lo público**.

Não há workflow de publicação automática nesta versão. A implantação pública dependerá de homologação específica.

## Projeto anterior preservado

Este repositório continha anteriormente o **AgenZap / Compass WhatsApp**, produto distinto do GEB Conecta. Todo o código e o antigo workflow FTP estão preservados na ramificação [`archive/agenzap-antes-geb-conecta`](https://github.com/aeduardasantana/gebconecta/tree/archive/agenzap-antes-geb-conecta). O histórico de commits original continua disponível.

A reorganização do GitHub **não exclui** arquivos que já tenham sido publicados na Locaweb. A manutenção futura do AgenZap deve ocorrer em repositório próprio, sem reutilizar a configuração de implantação do GEB Conecta.
