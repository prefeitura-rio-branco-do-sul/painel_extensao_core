# Painel Extensão Core - Prefeitura de Rio Branco do Sul

Núcleo visual e estrutural compartilhado para extensões de painéis eletrônicos de chamada de TV desenvolvidas pelo **Departamento de Tecnologia da Informação (DETEC)** da **Prefeitura Municipal de Rio Branco do Sul - PR**.

Este módulo desacopla a apresentação visual (100% viewport, carrossel de notícias RSS, relógio sincronizado, card "CHAMANDO AGORA", histórico e alerta sonoro/voz TTS) do sistema de origem dos dados (IDS Saúde, Gesuas, etc.).

---

## Estrutura do Módulo

```text
painel_extensao_core/
├── assets/
│   ├── css/                       # Folhas de estilo modulares institucionais
│   │   ├── calls.css              # Destaque de chamada e histórico
│   │   ├── header.css             # Cabeçalho superior e relógio
│   │   ├── layout.css             # Estrutura base em unidades de viewport (vw/vh)
│   │   ├── news.css               # Card de notícias e carrossel
│   │   ├── painel.css             # Agregador principal de CSS
│   │   └── responsive.css         # Adaptações responsivas
│   └── images/                    # Recursos visuais institucionais padrão
│       ├── brasao-rio-branco.png  # Brasão oficial de Rio Branco do Sul
│       ├── fallback-1.jpeg        # Notícia fallback 1
│       └── fallback-2.jpeg        # Notícia fallback 2
├── src/
│   ├── components/
│   │   ├── audio.js               # Serviço de áudio (Chime sonoro + SpeechSynthesis)
│   │   ├── calls.js               # Gestão da fila de chamadas e cálculo de tempo
│   │   ├── carousel.js            # Carrossel com rotação e ajuste dinâmico de linhas
│   │   └── clock.js               # Relógio digital e calendário em português
│   ├── config/
│   │   └── constants.js           # Constantes e intervalos padrão
│   ├── core/
│   │   └── panelEngine.js         # Orquestrador central genérico
│   ├── services/
│   │   └── rssService.js          # Consumo e sanitização do feed RSS oficial
│   └── utils/
│       ├── dom.js                 # Construtores de DOM e injeção de CSS
│       ├── formatters.js          # Formatadores de texto e tempo decorrido
│       └── validation.js          # Validação e higienização de chamadas
├── templates/
│   └── panel.html                 # Template semântico desacoplado
├── index.js                       # Ponto de entrada com reexportação completa
└── package.json
```

---

## Como um Adaptador de Sistema se Conecta ao Core

Cada sistema (ex: IDS Saúde ou Gesuas) cria um **Adapter** leve que observa as mudanças no sistema web de origem e injeta os eventos no `PanelEngine`:

```javascript
import { panelEngine } from "./core/index.js";

// 1. Define o adaptador do sistema
const meuSistemaAdapter = {
    init(engine) {
        // Exemplo: escuta evento ou intercepta API
        minhaApi.onChamada((dado) => {
            engine.announceCall({
                name: dado.nome,
                location: dado.sala,
                ticket: dado.senha || ""
            });
        });
    }
};

// 2. Inicializa o engine com os recursos do sistema
panelEngine.init({
    systemName: "Gesuas",
    logoSistema: chrome.runtime.getURL("assets/images/logo-gesuas.svg"),
    enableAudio: true, // ativa som de alerta e voz
    adapter: meuSistemaAdapter
});
```
