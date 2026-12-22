# AgenZap

Aplicativo de organização de contatos, campanhas e envios assistidos pelo WhatsApp, do GEB Tecnologia.

## Estrutura

- `agenzap/` contém a aplicação, seus arquivos estáticos, fontes Vite e recursos PWA.
- `index.html` e `sw.js` mantêm a página de entrada e a transição do service worker da raiz.
- `.github/workflows/deploy.yml` publica a entrada e a aplicação na Locaweb.

## Desenvolvimento

Na pasta `agenzap/`, consulte `package.json` para os comandos de desenvolvimento e build. Confira os caminhos e valide o build antes de substituir os arquivos estáticos publicados.

## Dados

As campanhas são mantidas localmente no navegador. Preserve a origem e o endereço de acesso para manter o acesso ao armazenamento existente.

## Separação

O ChatGEB é mantido em [repositório próprio](https://github.com/aeduardasantana/ChatGEB). O código anterior e o laboratório Apps Script permanecem no histórico da branch `archive/gebconecta-antes-limpeza-agenzap`. A publicação do AgenZap não remove arquivos remotos legados.
