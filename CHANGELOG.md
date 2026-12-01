# Registro de Alterações (Changelog)

Todas as modificações notáveis neste projeto são documentadas neste arquivo.

## [1.1.0] - 2026-12-01

### Adicionado
- Métodos de ciclo de vida de visibilidade no `PanelEngine`: `show()`, `hide()`, `isVisible()` e `syncMountContainer()`.
- Suporte nativo ao Top Layer da Fullscreen API (`fullscreenchange`), garantindo que o painel permaneça visível mesmo quando o sistema hospedeiro aciona `Element.requestFullscreen()`.
- Opções `startVisible` e `audioWhenHidden` no `PanelEngine.init()`.
- Suporte flexível a logotipos horizontais e quadrados via `.logo-sistema` e variáveis CSS (`--rbs-system-logo-height`, `--rbs-system-logo-width`, `--rbs-system-logo-max-width`).

### Modificado
- Removidas regras CSS específicas do UniGUI/IDS (`#O95_id` e `canvas`) de `assets/css/layout.css`; visibilidade de `#rbs-painel-app` agora controlada exclusivamente por `body.rbs-active`.
- Adicionado `overflow: hidden` em `.unit-title` e `.patient-name` para truncamento correto de títulos e nomes longos com reticências.
- Generalizado fallback de `parseDestination` de `"CONSULTÓRIO"` para `"ATENDIMENTO"`.
- Omitido separador `•` no histórico quando não há horário/timestamp informado.
- Reforçado `audio.js` com proteção contra falhas de rede no chime (`onerror`), cancelamento de chime anterior sobreposto e garantia de disparo único da síntese de voz.

## [1.0.0] - 2026-11-30

### Adicionado
- Criação e desacoplamento do núcleo compartilhado de extensão (`painel_extensao_core`).
- Orquestrador central genérico `PanelEngine` (`src/core/panelEngine.js`) que gerencia injeção de CSS, templates e integração com adaptadores de sistemas externos.
- Folhas de estilo modulares 100% viewport em `assets/css/` (`layout.css`, `header.css`, `calls.css`, `news.css`, `painel.css`, `responsive.css`).
- Recursos visuais institucionais padrão (Brasão oficial do município e imagens de contingência) em `assets/images/`.
- Componente de relógio e calendário sincronizados em tempo real (`src/components/clock.js`).
- Componente de carrossel de notícias integrado ao feed RSS oficial da Prefeitura com rotação dinâmica e ajuste automático de linhas (`src/components/carousel.js` e `src/services/rssService.js`).
- Gerenciamento de apresentação de chamadas e histórico com cálculo de tempo decorrido (`src/components/calls.js`).
- Serviço de áudio e voz sintetizada (`src/components/audio.js`) com sinal sonoro (*chime*) e sintetização Web Speech API.
- Template semântico desacoplado `templates/panel.html`.
- Pipeline de integração contínua (CI) no GitHub Actions (`.github/workflows/ci.yml`).
