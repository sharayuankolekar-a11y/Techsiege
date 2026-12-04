const { VISUAL_COMMUNICATION_CARDS } = require('../data/knowledgeHubData');
const { AppError } = require('../utils/appError');
const { sanitizeText } = require('../utils/sanitize');

const MAX_CACHE_ENTRIES = 120;
const TTS_TIMEOUT_MS = 8000;
const VALID_TTS_LANGS = new Set(['en', 'kn', 'hi']);

const audioCache = new Map();

function buildApprovedPublicPhraseMap() {
  const map = { en: new Set(), kn: new Set(), hi: new Set() };
  for (const card of VISUAL_COMMUNICATION_CARDS) {
    const enText = sanitizeText(card?.translations?.en || card?.text || '', 300);
    if (enText) map.en.add(enText);
    const knText = sanitizeText(card?.translations?.kn || '', 300);
    if (knText) map.kn.add(knText);
    const hiText = sanitizeText(card?.translations?.hi || '', 300);
    if (hiText) map.hi.add(hiText);
  }
  return map;
}

const APPROVED_PUBLIC_PHRASES = buildApprovedPublicPhraseMap();

function isApprovedPublicTtsPhrase(normalizedLang, cleanText) {
  return Boolean(APPROVED_PUBLIC_PHRASES[normalizedLang]?.has(cleanText));
}

function normalizeTtsLang(lang = 'en') {
  const base = String(lang || 'en')
    .trim()
    .toLowerCase()
    .split(/[-_]/)[0];
  return VALID_TTS_LANGS.has(base) ? base : null;
}

function getCacheKey(lang, text) {
  return `${lang}:${text}`;
}

function setCachedAudio(key, value) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, value);
}

async function fetchExternalTtsAudio(cleanText, normalizedLang) {
  const endpoint = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
    normalizedLang
  )}&q=${encodeURIComponent(cleanText)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TTS_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'audio/mpeg, audio/*;q=0.9',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new AppError(
        `Speech audio provider returned HTTP ${response.status}.`,
        503,
        'TTS_UNAVAILABLE'
      );
    }

    const contentType = String(response.headers.get('content-type') || '').toLowerCase();
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!contentType.includes('audio') || buffer.length < 64) {
      throw new AppError(
        'Speech audio service returned an invalid audio response.',
        503,
        'TTS_UNAVAILABLE'
      );
    }

    return { buffer, contentType: 'audio/mpeg' };
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(
      'Speech audio service is temporarily unavailable.',
      503,
      'TTS_UNAVAILABLE'
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function synthesizeSpeech({ text, lang = 'en' }, fetcher = fetchExternalTtsAudio) {
  const cleanText = sanitizeText(text, 300);
  if (!cleanText) {
    throw new AppError('Text for speech synthesis is required.', 400, 'INVALID_TTS_TEXT');
  }

  const normalizedLang = normalizeTtsLang(lang);
  if (!normalizedLang) {
    throw new AppError('Unsupported speech language.', 400, 'UNSUPPORTED_TTS_LANGUAGE');
  }

  if (!isApprovedPublicTtsPhrase(normalizedLang, cleanText)) {
    throw new AppError(
      'Speech synthesis endpoint is restricted to approved public Knowledge Hub phrases.',
      403,
      'TTS_FORBIDDEN_CONTENT'
    );
  }

  const cacheKey = getCacheKey(normalizedLang, cleanText);
  if (audioCache.has(cacheKey)) {
    const cached = audioCache.get(cacheKey);
    return { ...cached, cached: true };
  }

  const result = await fetcher(cleanText, normalizedLang);
  setCachedAudio(cacheKey, result);
  return { ...result, cached: false };
}

function clearTtsCache() {
  audioCache.clear();
}

module.exports = {
  normalizeTtsLang,
  isApprovedPublicTtsPhrase,
  synthesizeSpeech,
  clearTtsCache,
};
