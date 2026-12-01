// =============================================================
// Construtores de DOM e Injeção de Estilos
// =============================================================

import { formatCallAge } from "./formatters.js";

export const DEFAULT_PANEL_TEMPLATE = `<!-- ============================================================= -->
<!-- Template Estrutural do Painel RBS (Prefeitura de Rio Branco do Sul) -->
<!-- ============================================================= -->

<!-- Cabeçalho Superior -->
<header class="top-bar">
    <div class="logo-prefeitura">
        <img id="rbs-logo-pref" src="{{LOGO_PREFEITURA}}" alt="Prefeitura de Rio Branco do Sul">
    </div>
    
    <h1 class="unit-title" id="rbs-unit-title"></h1>
    
    <div class="header-right">
        <div class="date-time">
            <div class="date-info">
                <span class="day-of-week" id="rbs-day-of-week"></span>
                <span class="full-date" id="rbs-full-date"></span>
            </div>
            <div class="clock" id="rbs-clock" aria-label="Hora local"></div>
        </div>
        <div class="logo-ids logo-sistema" id="rbs-logo-sistema-container">
            <img id="rbs-logo-ids" class="rbs-logo-sistema-img" src="{{LOGO_SISTEMA}}" alt="{{NOME_SISTEMA}}">
        </div>
    </div>
</header>

<!-- Conteúdo Principal -->
<main class="main-container" id="rbs-main-container">
    <!-- Apresentação de Chamada (Destaque quando chamado) -->
    <section class="call-presentation" id="rbs-call-presentation" aria-live="assertive" aria-atomic="true">
        <div class="calling-status">CHAMANDO AGORA</div>
        <h2 class="calling-name" id="rbs-calling-name"></h2>
        <div class="calling-destination">
            <span class="destination-label">DESTINO</span>
            <span class="calling-location" id="rbs-calling-location"></span>
            <span class="destination-arrow" aria-hidden="true">→</span>
        </div>
        <div class="calling-ticket" id="rbs-calling-ticket"></div>
    </section>

    <!-- Card de Notícias (Esquerda) -->
    <section class="news-card">
        <div class="news-image-container">
            <img id="news-image" class="news-bg-image" src="" alt="Notícia da Prefeitura">
            <div class="tag-noticias">NOTÍCIAS DA PREFEITURA</div>
            <div class="carousel-dots" id="carousel-dots" aria-label="Navegação de notícias"></div>
        </div>
        <div class="news-content">
            <h2 id="news-title">Carregando notícias da prefeitura...</h2>
            <p id="news-subtitle"></p>
            <a class="news-link">Saiba mais em riobrancodosul.pr.gov.br</a>
        </div>
        <div class="news-progress">
            <span class="news-progress-indicator" id="rbs-progress-indicator"></span>
        </div>
    </section>

    <!-- Lista de Chamadas (Direita) -->
    <section class="calls-card">
        <h2 class="calls-title">ÚLTIMAS CHAMADAS</h2>
        <ul class="calls-list" id="rbs-calls-list"></ul>
    </section>
</main>

<footer class="bottom-bar"></footer>`;

let panelTemplateCache = typeof window !== "undefined" && window.__RBS_PANEL_TEMPLATE__ ? window.__RBS_PANEL_TEMPLATE__ : DEFAULT_PANEL_TEMPLATE;

export const setPanelTemplate = (html) => {
    panelTemplateCache = html;
};

export const fetchPanelTemplate = async (templateUrl) => {
    // 1. Se já houver template em cache (e for customizado), retorna
    if (panelTemplateCache && panelTemplateCache !== DEFAULT_PANEL_TEMPLATE) {
        return panelTemplateCache;
    }

    // 2. Tenta fazer fetch da URL indicada (ex: core/templates/panel.html)
    if (templateUrl) {
        try {
            const res = await fetch(templateUrl);
            if (res.ok) {
                panelTemplateCache = await res.text();
                return panelTemplateCache;
            }
        } catch (e) {
            console.warn("[Painel Core] Fetch do template via URL principal falhou:", e);
        }
    }

    // 3. Fallback de URLs alternativas conhecidas (suporta tanto core/templates quanto templates/)
    if (typeof chrome !== "undefined" && chrome.runtime?.getURL) {
        const fallbackUrls = [
            chrome.runtime.getURL("core/templates/panel.html"),
            chrome.runtime.getURL("templates/panel.html")
        ];
        for (const fbUrl of fallbackUrls) {
            if (fbUrl !== templateUrl) {
                try {
                    const res = await fetch(fbUrl);
                    if (res.ok) {
                        panelTemplateCache = await res.text();
                        return panelTemplateCache;
                    }
                } catch (_) {}
            }
        }
    }

    // 4. Fallback final garantido: retorna o template padrão embutido
    return panelTemplateCache || DEFAULT_PANEL_TEMPLATE;
};

export const injectStyles = (cssUrl) => {
    if (document.getElementById("rbs-painel-estilo-oficial")) return;
    const link = document.createElement("link");
    link.id = "rbs-painel-estilo-oficial";
    link.rel = "stylesheet";
    link.href = cssUrl;
    (document.head || document.documentElement).appendChild(link);
};

export const createPanelDOM = async (param1, param2, param3) => {
    let root = document.getElementById("rbs-painel-app");
    if (root) return root;

    root = document.createElement("div");
    root.id = "rbs-painel-app";

    let logoPrefeitura = "";
    let logoSistema = "";
    let nomeSistema = "Sistema";
    let templateUrl = "";

    if (typeof param1 === "object" && param1 !== null) {
        logoPrefeitura = param1.logoPrefeitura || "";
        logoSistema = param1.logoSistema || param1.logoIds || "";
        nomeSistema = param1.nomeSistema || param1.systemName || "Sistema";
        templateUrl = param1.templateUrl || param2 || "";
    } else {
        logoPrefeitura = param1 || "";
        logoSistema = param2 || "";
        templateUrl = param3 || "";
    }

    let template = await fetchPanelTemplate(templateUrl);
    if (!template && typeof window !== "undefined" && window.__RBS_PANEL_TEMPLATE__) {
        template = window.__RBS_PANEL_TEMPLATE__;
    }

    if (template) {
        root.innerHTML = template
            .replace(/\{\{LOGO_PREFEITURA\}\}/g, logoPrefeitura)
            .replace(/\{\{LOGO_SISTEMA\}\}/g, logoSistema)
            .replace(/\{\{LOGO_IDS\}\}/g, logoSistema)
            .replace(/\{\{NOME_SISTEMA\}\}/g, nomeSistema);

        if (!logoSistema) {
            const logoContainer = root.querySelector("#rbs-logo-sistema-container");
            if (logoContainer) logoContainer.style.display = "none";
        }
    } else {
        console.error("[Painel Core] Nenhum template HTML encontrado para inicializar o painel.");
    }

    return root;
};

export const createHistoryItem = (name, location, calledAt, timeStr = "", active = false) => {
    const item = document.createElement("li");
    item.className = `call-item${active ? " active" : ""}`;
    if (calledAt !== null && calledAt !== undefined && !Number.isNaN(Number(calledAt))) {
        item.dataset.calledAt = String(calledAt);
    }
    item.dataset.location = location;
    item.dataset.timeStr = timeStr || "";

    const patient = document.createElement("span");
    patient.className = "patient-name";
    patient.textContent = name;

    const destination = document.createElement("span");
    destination.className = "call-location";
    const ageLabel = timeStr || (calledAt ? formatCallAge(calledAt, timeStr) : "");
    destination.textContent = ageLabel ? `${location} • ${ageLabel}` : location;

    item.append(patient, destination);
    return item;
};
