// =============================================================
// Core Compartilhado - Extensão do Painel Institucional
// Prefeitura Municipal de Rio Branco do Sul - PR
// =============================================================

export { PanelEngine, panelEngine } from "./src/core/panelEngine.js";
export { initAudioService } from "./src/components/audio.js";
export { initCalls } from "./src/components/calls.js";
export { initCarousel } from "./src/components/carousel.js";
export { initClock } from "./src/components/clock.js";
export { fetchRssNews } from "./src/services/rssService.js";
export { injectStyles, createPanelDOM, createHistoryItem, fetchPanelTemplate, setPanelTemplate } from "./src/utils/dom.js";
export { parseDestination, formatCallAge } from "./src/utils/formatters.js";
export { isValidPatientName, isValidLocation, isValidTicket } from "./src/utils/validation.js";
export * from "./src/config/constants.js";
