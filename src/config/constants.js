// =============================================================
// Configurações e Constantes Globais - Core do Painel Institucional
// =============================================================

export const getExtUrl = (file) =>
    typeof chrome !== "undefined" && chrome.runtime?.getURL
        ? chrome.runtime.getURL(file)
        : file;

// Helper para caminhos do core (que residem sob a pasta core/ quando utilizado como submódulo)
export const getCoreExtUrl = (file) => {
    const clean = file.startsWith("/") ? file.slice(1) : file;
    const corePath = clean.startsWith("core/") ? clean : `core/${clean}`;
    return getExtUrl(corePath);
};

// Recursos Visuais Padrão (Institucionais)
export const LOGO_PREFEITURA = getCoreExtUrl("assets/images/brasao-rio-branco.png");
export const LOGO_PREFEITURA_FALLBACK = getCoreExtUrl("assets/images/brasao-rio-branco.png");
export const DEFAULT_IMG_FACHADA = getCoreExtUrl("assets/images/fallback-1.jpeg");
export const DEFAULT_IMG_BEZERROS = getCoreExtUrl("assets/images/fallback-2.jpeg");
export const CSS_URL = getCoreExtUrl("assets/css/painel.css");
export const TEMPLATE_URL = getCoreExtUrl("templates/panel.html");

// Notícias Oficiais (Feed RSS da Prefeitura)
export const RSS_URL = "https://api.rss2json.com/v1/api.json?rss_url=https://riobrancodosul.atende.net/cidadao/rss/noticias";

// Temporizadores Padrão (ms)
export const CALL_PRESENTATION_DURATION = 15000;
export const SLIDE_ROTATION_INTERVAL = 8000;
export const RSS_REFRESH_INTERVAL = 10 * 60 * 1000;
export const CALL_AGE_UPDATE_INTERVAL = 15000;
export const MAX_CALL_HISTORY = 10;

// Áudio e Voz Padrão
export const DEFAULT_CHIME_URL = "https://pmrbs.eossuite.com.br/resolverLink/01M4X51CD25XTQTRZXXVRWEANB";
export const DEFAULT_AUDIO_RATE = 0.9;
export const DEFAULT_AUDIO_LANG = "pt-BR";

// Slides Iniciais de Contingência
export const INITIAL_SLIDES = [
    {
        image: DEFAULT_IMG_FACHADA,
        alt: "Fachada da Prefeitura de Rio Branco do Sul",
        title: "Aprovados no Concurso Público 001/2026: apresentação de documentos",
        subtitle: "Candidatos convocados devem comparecer com a documentação para posse conforme cronograma oficial."
    },
    {
        image: DEFAULT_IMG_BEZERROS,
        alt: "Bezerras em propriedade rural",
        title: "VACINAÇÃO CONTRA BRUCELOSE: AGENDAMENTO PRÉVIO",
        subtitle: "Imunização é obrigatória para bezerras bovinas e bubalinas de 3 a 8 meses de idade."
    }
];

export const FALLBACK_IMAGES = [DEFAULT_IMG_FACHADA, DEFAULT_IMG_BEZERROS];
