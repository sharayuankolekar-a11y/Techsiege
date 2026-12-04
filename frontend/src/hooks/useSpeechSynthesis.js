import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildBackendTtsUrl,
  findMatchingSpeechVoice,
  formatVoiceUnavailableMessage,
} from '../utils/speechVoiceUtils';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export function useSpeechSynthesis({
  enabled = true,
  language = 'en-IN',
  allowBackendFallback = false,
} = {}) {
  const hasBrowserSpeech =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const hasAudioPlayback =
    typeof window !== 'undefined' && typeof window.Audio !== 'undefined';

  const isSupported = hasBrowserSpeech || hasAudioPlayback;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState(() =>
    hasBrowserSpeech ? window.speechSynthesis.getVoices() || [] : []
  );
  const [voicesLoaded, setVoicesLoaded] = useState(() =>
    hasBrowserSpeech ? (window.speechSynthesis.getVoices() || []).length > 0 : false
  );
  const [speechError, setSpeechError] = useState('');
  const speechRunIdRef = useRef(0);
  const audioRef = useRef(null);

  const stopAudioElement = useCallback(() => {
    const activeAudio = audioRef.current;
    if (!activeAudio) return;
    try {
      activeAudio.onplay = null;
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.removeAttribute('src');
      activeAudio.load();
    } catch {
      // Ignore audio cleanup errors across browsers
    } finally {
      audioRef.current = null;
    }
  }, []);

  const refreshVoices = useCallback(() => {
    if (!hasBrowserSpeech) return [];
    const current = window.speechSynthesis.getVoices() || [];
    setVoices(current);
    if (current.length > 0) {
      setVoicesLoaded(true);
    }
    return current;
  }, [hasBrowserSpeech]);

  useEffect(() => {
    if (!hasBrowserSpeech) return undefined;

    refreshVoices();

    const handleVoicesChanged = () => {
      const updated = window.speechSynthesis.getVoices() || [];
      setVoices(updated);
      setVoicesLoaded(true);
      setSpeechError('');
    };

    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', handleVoicesChanged);
      return () => {
        synth.removeEventListener('voiceschanged', handleVoicesChanged);
      };
    }

    const previousHandler = synth.onvoiceschanged;
    synth.onvoiceschanged = handleVoicesChanged;
    return () => {
      synth.onvoiceschanged = previousHandler || null;
    };
  }, [hasBrowserSpeech, refreshVoices]);

  const clearSpeechError = useCallback(() => {
    setSpeechError('');
  }, []);

  const stop = useCallback(() => {
    speechRunIdRef.current += 1;
    if (hasBrowserSpeech) {
      window.speechSynthesis.cancel();
    }
    stopAudioElement();
    setIsSpeaking(false);
  }, [hasBrowserSpeech, stopAudioElement]);

  const hasVoiceForLanguage = useCallback(
    (targetLocale = language) => {
      const currentVoices = voices.length > 0 ? voices : refreshVoices();
      return Boolean(findMatchingSpeechVoice(currentVoices, targetLocale));
    },
    [language, refreshVoices, voices]
  );

  const speak = useCallback(
    (text, overrideLocale = null, options = {}) => {
      setSpeechError('');

      if (!enabled || !isSupported || !text || !text.trim()) {
        return false;
      }

      const trimmedText = text.trim();
      const targetLocale = overrideLocale || language || 'en-IN';
      const canUseBackendFallback =
        typeof options?.allowBackendFallback === 'boolean'
          ? options.allowBackendFallback
          : allowBackendFallback;
      const runId = ++speechRunIdRef.current;

      if (hasBrowserSpeech) {
        window.speechSynthesis.cancel();
      }
      stopAudioElement();

      // 1. Prefer matching native browser voice when available for targetLocale
      const availableVoices = hasBrowserSpeech ? refreshVoices() : [];
      const matchedVoice = findMatchingSpeechVoice(availableVoices, targetLocale);

      if (hasBrowserSpeech && matchedVoice) {
        const utterance = new window.SpeechSynthesisUtterance(trimmedText);
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang || targetLocale;
        utterance.rate = 0.95;
        utterance.pitch = 1;

        utterance.onstart = () => {
          if (speechRunIdRef.current === runId) {
            setIsSpeaking(true);
          }
        };
        utterance.onend = () => {
          if (speechRunIdRef.current === runId) {
            setIsSpeaking(false);
          }
        };
        utterance.onerror = () => {
          if (speechRunIdRef.current === runId) {
            setIsSpeaking(false);
          }
        };

        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
        return true;
      }

      // 2. Public Knowledge Hub fallback ONLY when explicitly opted in; never send private clinical text externally.
      if (canUseBackendFallback && hasAudioPlayback) {
        const ttsUrl = buildBackendTtsUrl(API_BASE_URL, trimmedText, targetLocale);
        const audio = new window.Audio(ttsUrl);
        audioRef.current = audio;

        audio.onplay = () => {
          if (speechRunIdRef.current === runId) {
            setIsSpeaking(true);
          }
        };
        audio.onended = () => {
          if (speechRunIdRef.current === runId) {
            stopAudioElement();
            setIsSpeaking(false);
          }
        };
        audio.onerror = () => {
          if (speechRunIdRef.current === runId) {
            stopAudioElement();
            setIsSpeaking(false);
            setSpeechError(
              `${formatVoiceUnavailableMessage(targetLocale)} The backend speech audio service could not play this phrase.`
            );
          }
        };

        setIsSpeaking(true);
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            if (speechRunIdRef.current === runId) {
              stopAudioElement();
              setIsSpeaking(false);
              setSpeechError(
                `${formatVoiceUnavailableMessage(targetLocale)} Audio playback could not start.`
              );
            }
          });
        }
        return true;
      }

      setIsSpeaking(false);
      setSpeechError(
        canUseBackendFallback
          ? formatVoiceUnavailableMessage(targetLocale)
          : `${formatVoiceUnavailableMessage(targetLocale)} Private clinical audio is restricted to local browser voices and is never sent to external services.`
      );
      return false;
    },
    [
      allowBackendFallback,
      enabled,
      hasAudioPlayback,
      hasBrowserSpeech,
      isSupported,
      language,
      refreshVoices,
      stopAudioElement,
    ]
  );

  useEffect(() => {
    if (!enabled) {
      stop();
    }
  }, [enabled, stop]);

  useEffect(() => {
    return () => {
      if (hasBrowserSpeech) {
        window.speechSynthesis.cancel();
      }
      stopAudioElement();
    };
  }, [hasBrowserSpeech, stopAudioElement]);

  return {
    isSupported,
    isSpeaking,
    voices,
    voicesLoaded,
    speechError,
    clearSpeechError,
    refreshVoices,
    hasVoiceForLanguage,
    speak,
    stop,
  };
}
