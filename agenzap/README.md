# AgenZap — aplicativo preservado

O AgenZap é a ferramenta de organização de contatos, campanhas e envios assistidos pelo WhatsApp, antes existente na raiz deste repositório. Foi movido para uma pasta própria, sem fundir suas mensagens ou seus dados com o ChatGEB.

- `index.html` + `assets/`: versão estática previamente compilada para navegação.
- `src/` + `source-index.html` + `package.json` + `vite.config.js`: fontes para futuras atualizações com Vite. Para recompilar, usar este diretório como raiz do projeto.
- `manifest.webmanifest` e `sw.js`: metadados da PWA anterior.
- Branch [archive/agenzap-antes-geb-conecta](https://github.com/aeduardasantana/gebconecta/tree/archive/agenzap-antes-geb-conecta): versão original e histórico do projeto.

A aplicação mantém dados de campanha localmente no dispositivo; copiar arquivos do GitHub **não migra o localStorage** de uma origem/domínio para outra. Se o endereço de publicação mudar, verificar exportação/importação dos registros existentes antes da migração.

Esta pasta foi preparada sem acionar o antigo deploy FTP. A versão compilada e o código-fonte preservados podem corresponder a etapas diferentes do AgenZap; antes de publicar uma atualização de produção, gerar e testar um build novo.
