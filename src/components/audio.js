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

    const playCallAudio = (name, location) => {
        if (!enabled || !name) return;

        const cleanLoc = location || "Atendimento";
        const textToSpeak = phraseTemplate
            .replace("{name}", name)
            .replace("{location}", cleanLoc);

        if (!chimeUrl) {
            speak(textToSpeak);
            return;
        }

        try {
            const chime = new Audio(chimeUrl);

            chime.onended = () => {
                speak(textToSpeak);
            };

            chime.play().catch((err) => {
                console.warn("[Painel Audio] Alerta sonoro bloqueado ou offline. Falando diretamente...", err);
                speak(textToSpeak);
            });
        } catch (e) {
            speak(textToSpeak);
        }
    };

    const stop = () => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    };

    return {
        playCallAudio,
        speak,
        stop,
        isEnabled: () => true
    };
};
