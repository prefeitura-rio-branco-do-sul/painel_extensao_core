// =============================================================
// Componente de Chamadas - Apresentação e Histórico (Genérico)
// =============================================================

import { CALL_PRESENTATION_DURATION, MAX_CALL_HISTORY, CALL_AGE_UPDATE_INTERVAL } from "../config/constants.js";
import { isValidPatientName, isValidLocation, isValidTicket } from "../utils/validation.js";
import { parseDestination, formatCallAge } from "../utils/formatters.js";
import { createHistoryItem } from "../utils/dom.js";

export const initCalls = (elements, options = {}) => {
    const {
        mainContainer,
        callPresentation,
        callingName,
        callingTicket,
        callingLocation,
        callsList
    } = elements;

    const {
        presentationDuration = CALL_PRESENTATION_DURATION,
        maxHistory = MAX_CALL_HISTORY,
        onCallEnd,
        onCallAnnounced
    } = options;

    let callTimeout = null;

    const updateCallAges = () => {
        if (!callsList) return;
        callsList.querySelectorAll("[data-called-at]").forEach((item) => {
            const calledAt = Number(item.dataset.calledAt);
            const location = item.dataset.location;
            const timeStr = item.dataset.timeStr;
            const locEl = item.querySelector(".call-location");
            if (locEl) {
                const ageLabel = formatCallAge(calledAt, timeStr);
                locEl.textContent = ageLabel ? `${location} • ${ageLabel}` : location;
            }
        });
    };

    const announceCall = (call) => {
        if (!call || typeof call !== "object") return;
        const name = (call.name || "").trim();
        const rawLoc = (call.location || "").trim();
        const rawTicket = (call.ticket || "").trim();

        if (!isValidPatientName(name)) {
            console.log(`[Painel Core] Chamada ignorada (placeholder/inválido): "${name}"`);
            return;
        }

        const parsed = parseDestination(rawLoc);
        const location = isValidLocation(parsed.location) ? parsed.location : (isValidLocation(rawLoc) ? rawLoc : "ATENDIMENTO");
        const cleanTicket = isValidTicket(rawTicket) ? rawTicket.replace(/^senha\s*:?\s*/i, "").trim() : "";

        console.log(`[Painel Core] Chamando: ${name} -> ${location} ${cleanTicket ? `(${cleanTicket})` : ""}`);

        if (callingName) callingName.textContent = name;
        if (callingLocation) callingLocation.textContent = location;
        if (callingTicket) {
            callingTicket.textContent = cleanTicket ? `Senha ${cleanTicket}` : "";
            callingTicket.hidden = !cleanTicket;
        }

        if (callPresentation) {
            callPresentation.setAttribute(
                "aria-label",
                `Chamando agora: ${name}. Dirija-se a ${location}.`
            );
        }

        if (mainContainer) {
            mainContainer.classList.add("is-calling");
        }

        if (callsList) {
            callsList.querySelectorAll(".current-call").forEach((el) => el.classList.remove("current-call"));
            callsList.querySelectorAll(".call-item.active").forEach((el) => el.classList.remove("active"));

            const historyItem = createHistoryItem(
                name,
                location,
                call.timestamp || Date.now(),
                call.timeStr || parsed.timeStr || "",
                true
            );
            historyItem.classList.add("current-call");
            callsList.prepend(historyItem);

            while (callsList.children.length > maxHistory) {
                callsList.lastElementChild.remove();
            }
        }

        if (typeof onCallAnnounced === "function") {
            try {
                onCallAnnounced({ name, location, ticket: cleanTicket, timestamp: call.timestamp || Date.now() });
            } catch (err) {
                console.error("[Painel Core] Erro no callback onCallAnnounced:", err);
            }
        }

        window.clearTimeout(callTimeout);
        callTimeout = window.setTimeout(() => {
            if (mainContainer) mainContainer.classList.remove("is-calling");
            if (callsList) {
                const cur = callsList.querySelector(".current-call");
                if (cur) cur.classList.remove("current-call");
            }
            if (typeof onCallEnd === "function") {
                onCallEnd();
            }
        }, presentationDuration);
    };

    const setInitialCalls = (callsArray) => {
        if (!callsList || !Array.isArray(callsArray) || callsArray.length === 0) return;

        callsList.innerHTML = "";
        callsArray.forEach((c, idx) => {
            if (!c || !isValidPatientName(c.name)) return;
            const parsed = parseDestination(c.location || "");
            const location = isValidLocation(parsed.location) ? parsed.location : (isValidLocation(c.location) ? c.location : "ATENDIMENTO");
            const calledAt = c.calledAt !== undefined ? c.calledAt : (c.timestamp !== undefined ? c.timestamp : null);
            const timeStr = c.timeStr || parsed.timeStr || "";

            const item = createHistoryItem(c.name, location, calledAt, timeStr, idx === 0);
            callsList.appendChild(item);
        });
    };

    const ageTimer = window.setInterval(updateCallAges, CALL_AGE_UPDATE_INTERVAL);

    // Expõe announceCall globalmente para integrações externas
    window.announceCall = announceCall;
    window.addEventListener("patient-called", (event) => {
        if (event.detail) announceCall(event.detail);
    });

    const destroy = () => {
        window.clearInterval(ageTimer);
        window.clearTimeout(callTimeout);
    };

    return {
        announceCall,
        setInitialCalls,
        updateCallAges,
        destroy,
        timers: [ageTimer]
    };
};
