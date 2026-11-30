# Registro de Alterações (Changelog)

Todas as modificações notáveis neste projeto são documentadas neste arquivo.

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
