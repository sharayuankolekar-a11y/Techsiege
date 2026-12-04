export const LANGUAGE_SPEECH_CONFIG = {
  en: { code: 'en', locale: 'en-IN', label: 'English' },
  kn: { code: 'kn', locale: 'kn-IN', label: 'Kannada' },
  hi: { code: 'hi', locale: 'hi-IN', label: 'Hindi' },
};

export function normalizeLangTag(lang) {
  return String(lang || '')
    .trim()
    .replace(/_/g, '-')
    .toLowerCase();
}

export function getSpeechLocaleForLanguage(languageCode) {
  const normalized = normalizeLangTag(languageCode);
  if (!normalized) return 'en-IN';
  const base = normalized.split('-')[0];
  if (LANGUAGE_SPEECH_CONFIG[base]) {
    return LANGUAGE_SPEECH_CONFIG[base].locale;
  }
  return languageCode;
}

export function getLanguageLabelForLocale(localeOrCode) {
  const base = normalizeLangTag(localeOrCode).split('-')[0];
  return LANGUAGE_SPEECH_CONFIG[base]?.label || String(localeOrCode || 'Selected language');
}

export function getBaseLanguageCode(localeOrCode) {
  const base = normalizeLangTag(localeOrCode).split('-')[0];
  return LANGUAGE_SPEECH_CONFIG[base]?.code || 'en';
}

export function buildBackendTtsUrl(apiBaseUrl, text, localeOrCode) {
  const cleanBase = String(apiBaseUrl || 'http://localhost:5000').replace(/\/+$/, '');
  const langCode = getBaseLanguageCode(localeOrCode);
  const trimmed = String(text || '').trim().slice(0, 300);
  const params = new URLSearchParams({ lang: langCode, text: trimmed });
  return `${cleanBase}/api/knowledge/tts?${params.toString()}`;
}

export function getCardSpeechPayload(card, languageCode) {
  const normalized = normalizeLangTag(languageCode).split('-')[0] || 'en';
  const locale = getSpeechLocaleForLanguage(normalized);
  const languageLabel = getLanguageLabelForLocale(normalized);

  if (normalized === 'en') {
    return {
      text: card?.translations?.en || card?.text || '',
      lang: locale,
      languageCode: 'en',
      languageLabel,
    };
  }

  return {
    text: card?.translations?.[normalized] || '',
    lang: locale,
    languageCode: normalized,
    languageLabel,
  };
}

export function findMatchingSpeechVoice(voices = [], targetLocale = 'en-IN') {
  if (!Array.isArray(voices) || voices.length === 0) {
    return null;
  }

  const normalizedTarget = normalizeLangTag(targetLocale);
  const targetBase = normalizedTarget.split('-')[0];
  if (!targetBase) return null;

  const validVoices = voices.filter(
    (voice) => voice && typeof voice.lang === 'string' && voice.lang.trim().length > 0
  );

  // 1. Exact BCP-47 tag match (e.g., kn-IN, hi-IN, en-IN)
  const exactMatch = validVoices.find(
    (voice) => normalizeLangTag(voice.lang) === normalizedTarget
  );
  if (exactMatch) {
    return exactMatch;
  }

  // 2. Same base language match (e.g., kn, hi, or en-US/en-GB for English)
  // Never returns an English voice when targetBase is 'kn' or 'hi'.
  const baseMatches = validVoices.filter(
    (voice) => normalizeLangTag(voice.lang).split('-')[0] === targetBase
  );
  if (baseMatches.length > 0) {
    return baseMatches.find((voice) => voice.default) || baseMatches[0];
  }

  return null;
}

export function formatVoiceUnavailableMessage(targetLocale) {
  const label = getLanguageLabelForLocale(targetLocale);
  const locale = getSpeechLocaleForLanguage(targetLocale);
  return `${label} (${locale}) speech voice is unavailable on this browser or device. The ${label} translation remains visible above; English fallback is disabled so the wrong language is not spoken.`;
}
