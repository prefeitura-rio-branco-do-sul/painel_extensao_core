// =============================================================
// Serviço de Áudio e Voz Sintética (TTS + Chime)
// =============================================================

import { DEFAULT_CHIME_URL, DEFAULT_AUDIO_RATE, DEFAULT_AUDIO_LANG } from "../config/constants.js";

export const initAudioService = (options = {}) => {
    const {
        enabled = true,
        chimeUrl = DEFAULT_CHIME_URL,
        rate = DEFAULT_AUDIO_RATE,
        lang = DEFAULT_AUDIO_LANG,
        phraseTemplate = "{name}, comparecer a {location}"
    } = options;

    if (!enabled) {
        return {
            playCallAudio: () => {},
            speak: () => {},
            stop: () => {},
            isEnabled: () => false
        };
    }

    let activeChime = null;

    const speak = (text) => {
        if (!("speechSynthesis" in window)) {
            console.warn("[Painel Audio] SpeechSynthesis não suportado neste navegador.");
            return;
        }

        try {
            window.speechSynthesis.cancel(); // Cancela chamadas pendentes anteriores
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = rate;
            window.speechSynthesis.speak(utterance);
        } catch (err) {
            console.error("[Painel Audio] Erro ao reproduzir fala:", err);
        }
    };

    const stop = () => {
        if (activeChime) {
            try {
                activeChime.onended = null;
                activeChime.onerror = null;
                activeChime.pause();
                activeChime.currentTime = 0;
            } catch (_) {}
            activeChime = null;
        }
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    };

    const playCallAudio = (name, location) => {
        if (!enabled || !name) return;

        const cleanLoc = location || "Atendimento";
        const textToSpeak = phraseTemplate
            .replace("{name}", name)
            .replace("{location}", cleanLoc);

        stop();

        if (!chimeUrl) {
            speak(textToSpeak);
            return;
        }

        let spoken = false;
        const speakOnce = () => {
            if (spoken) return;
            spoken = true;
            speak(textToSpeak);
        };

        try {
            const chime = new Audio(chimeUrl);
            activeChime = chime;

            chime.onended = () => {
                if (activeChime === chime) activeChime = null;
                speakOnce();
            };

            chime.onerror = () => {
                if (activeChime === chime) activeChime = null;
                console.warn("[Painel Audio] Erro ao carregar arquivo de alerta sonoro. Falando diretamente...");
                speakOnce();
            };

            chime.play().catch((err) => {
                if (activeChime === chime) activeChime = null;
                console.warn("[Painel Audio] Alerta sonoro bloqueado ou offline. Falando diretamente...", err);
                speakOnce();
            });
        } catch (e) {
            speakOnce();
        }
    };

    return {
        playCallAudio,
        speak,
        stop,
        isEnabled: () => true
    };
};
