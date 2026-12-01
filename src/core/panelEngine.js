// =============================================================
// Núcleo do Painel Institucional - Orquestrador Genérico
// =============================================================

import {
    LOGO_PREFEITURA,
    LOGO_PREFEITURA_FALLBACK,
    DEFAULT_IMG_FACHADA,
    CSS_URL,
    TEMPLATE_URL,
    RSS_URL,
    INITIAL_SLIDES,
    FALLBACK_IMAGES,
    RSS_REFRESH_INTERVAL,
    CALL_PRESENTATION_DURATION,
    DEFAULT_CHIME_URL,
    DEFAULT_AUDIO_RATE,
    DEFAULT_AUDIO_LANG
} from "../config/constants.js";

import { injectStyles, createPanelDOM } from "../utils/dom.js";
import { initClock } from "../components/clock.js";
import { initCarousel } from "../components/carousel.js";
import { initCalls } from "../components/calls.js";
import { initAudioService } from "../components/audio.js";
import { fetchRssNews } from "../services/rssService.js";

export class PanelEngine {
    constructor() {
        this.initialized = false;
        this.rootElement = null;
        this.config = {};
        this.calls = null;
        this.carousel = null;
        this.audio = null;
        this.elements = {};
    }

    async init(config = {}) {
        if (this.initialized) return this;
        this.initialized = true;

        this.config = {
            logoPrefeitura: config.logoPrefeitura || LOGO_PREFEITURA,
            logoPrefeituraFallback: config.logoPrefeituraFallback || LOGO_PREFEITURA_FALLBACK,
            logoSistema: config.logoSistema || "",
            systemName: config.systemName || "Painel Institucional",
            cssUrl: config.cssUrl || CSS_URL,
            templateUrl: config.templateUrl || TEMPLATE_URL,
            rssUrl: config.rssUrl || RSS_URL,
            defaultUnitTitle: config.defaultUnitTitle || "UNIDADE DE ATENDIMENTO",
            callDuration: config.callDuration || CALL_PRESENTATION_DURATION,
            enableAudio: Boolean(config.enableAudio),
            audioWhenHidden: Boolean(config.audioWhenHidden),
            startVisible: config.startVisible !== false,
            audioChimeUrl: config.audioChimeUrl || DEFAULT_CHIME_URL,
            audioRate: config.audioRate || DEFAULT_AUDIO_RATE,
            audioLang: config.audioLang || DEFAULT_AUDIO_LANG,
            phraseTemplate: config.phraseTemplate || "{name}, comparecer a {location}",
            ...config
        };

        console.log(`[Painel Core] Inicializando interface para: ${this.config.systemName}...`);

        // 1. Injeta CSS institucional
        injectStyles(this.config.cssUrl);

        // 2. Monta a interface do Painel a partir do template desacoplado
        const rbsApp = await createPanelDOM({
            logoPrefeitura: this.config.logoPrefeitura,
            logoSistema: this.config.logoSistema,
            systemName: this.config.systemName,
            templateUrl: this.config.templateUrl
        });

        this.rootElement = rbsApp;
        this.syncMountContainer();

        // Garante visibilidade no Top Layer caso o sistema utilize Element.requestFullscreen()
        document.addEventListener("fullscreenchange", () => this.syncMountContainer());
        document.addEventListener("webkitfullscreenchange", () => this.syncMountContainer());

        // 3. Define visibilidade inicial
        if (this.config.startVisible) {
            document.body.classList.add("rbs-active");
        } else {
            document.body.classList.remove("rbs-active");
        }

        // 4. Mapeamento de Elementos da Interface
        this.elements = {
            clockEl: document.getElementById("rbs-clock"),
            dayOfWeekEl: document.getElementById("rbs-day-of-week"),
            fullDateEl: document.getElementById("rbs-full-date"),
            titleEl: document.getElementById("rbs-unit-title"),
            mainContainer: document.getElementById("rbs-main-container"),
            callPresentation: document.getElementById("rbs-call-presentation"),
            callingName: document.getElementById("rbs-calling-name"),
            callingTicket: document.getElementById("rbs-calling-ticket"),
            callingLocation: document.getElementById("rbs-calling-location"),
            callsList: document.getElementById("rbs-calls-list"),
            newsImage: document.getElementById("news-image"),
            newsTitle: document.getElementById("news-title"),
            newsSubtitle: document.getElementById("news-subtitle"),
            progressIndicator: document.getElementById("rbs-progress-indicator"),
            dotsContainer: document.getElementById("rbs-carousel-dots") || document.getElementById("carousel-dots"),
            logoPrefImg: document.getElementById("rbs-logo-pref")
        };

        // Fallback do Brasão
        if (this.elements.logoPrefImg) {
            this.elements.logoPrefImg.onerror = () => {
                this.elements.logoPrefImg.src = this.config.logoPrefeituraFallback;
            };
        }

        // Define o Título Padrão
        if (this.elements.titleEl) {
            this.elements.titleEl.textContent = this.config.defaultUnitTitle;
        }

        // 5. Inicializa o Relógio
        initClock(this.elements.clockEl, this.elements.dayOfWeekEl, this.elements.fullDateEl);

        // 6. Inicializa o Serviço de Áudio
        this.audio = initAudioService({
            enabled: this.config.enableAudio,
            chimeUrl: this.config.audioChimeUrl,
            rate: this.config.audioRate,
            lang: this.config.audioLang,
            phraseTemplate: this.config.phraseTemplate
        });

        // 7. Inicializa o Carrossel de Notícias
        this.carousel = initCarousel(
            {
                newsImage: this.elements.newsImage,
                newsTitle: this.elements.newsTitle,
                newsSubtitle: this.elements.newsSubtitle,
                progressIndicator: this.elements.progressIndicator,
                dotsContainer: this.elements.dotsContainer,
                mainContainer: this.elements.mainContainer
            },
            INITIAL_SLIDES
        );

        // 8. Inicializa Gerenciador de Chamadas
        this.calls = initCalls(
            {
                mainContainer: this.elements.mainContainer,
                callPresentation: this.elements.callPresentation,
                callingName: this.elements.callingName,
                callingTicket: this.elements.callingTicket,
                callingLocation: this.elements.callingLocation,
                callsList: this.elements.callsList
            },
            {
                presentationDuration: this.config.callDuration,
                onCallEnd: () => this.carousel && this.carousel.adjustLines(),
                onCallAnnounced: (call) => {
                    if (this.config.enableAudio && this.audio && (this.isVisible() || this.config.audioWhenHidden)) {
                        this.audio.playCallAudio(call.name, call.location);
                    }
                }
            }
        );

        // 9. Carga do Feed RSS
        const loadRss = async () => {
            const items = await fetchRssNews(this.config.rssUrl, FALLBACK_IMAGES);
            if (items && items.length > 0) {
                this.carousel.setSlides(items);
            }
        };

        loadRss();
        window.setInterval(loadRss, RSS_REFRESH_INTERVAL);

        // 10. Conecta o Adaptador Específico do Sistema
        if (this.config.adapter && typeof this.config.adapter.init === "function") {
            try {
                this.config.adapter.init(this);
            } catch (err) {
                console.error("[Painel Core] Erro ao inicializar adapter:", err);
            }
        }

        return this;
    }

    syncMountContainer() {
        if (!this.rootElement) return;
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
        let targetContainer = document.body;

        // Se um elemento filho do body estiver em Fullscreen (Top Layer), monta o painel dentro dele
        if (fsEl && fsEl !== document.documentElement && fsEl !== document.body && fsEl !== this.rootElement) {
            targetContainer = fsEl;
        }

        if (targetContainer && this.rootElement.parentElement !== targetContainer) {
            targetContainer.appendChild(this.rootElement);
        }
    }

    show() {
        this.syncMountContainer();
        if (!document.body.classList.contains("rbs-active")) {
            document.body.classList.add("rbs-active");
            if (this.carousel && typeof this.carousel.adjustLines === "function") {
                window.requestAnimationFrame(() => this.carousel.adjustLines());
            }
        }
    }

    hide() {
        if (document.body.classList.contains("rbs-active")) {
            document.body.classList.remove("rbs-active");
        }
        this.syncMountContainer();
    }

    isVisible() {
        return document.body.classList.contains("rbs-active");
    }

    setUnitTitle(title) {
        if (this.elements.titleEl && title) {
            this.elements.titleEl.textContent = title.toUpperCase();
        }
    }

    announceCall(callData) {
        if (this.calls) {
            this.calls.announceCall(callData);
        }
    }

    setInitialCalls(callsArray) {
        if (this.calls) {
            this.calls.setInitialCalls(callsArray);
        }
    }

    playAudio(name, location) {
        if (this.audio) {
            this.audio.playCallAudio(name, location);
        }
    }
}

// Instância singleton padrão exportada
export const panelEngine = new PanelEngine();
