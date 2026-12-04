const Groq = require('groq-sdk');
const { LANGUAGE_NAMES } = require('../config/constants');
const { env } = require('../config/env');
const { AppError } = require('../utils/appError');
const { sanitizeText } = require('../utils/sanitize');

let groqClient = null;

function isAiConfigured() {
  return Boolean(env.groqApiKey);
}

function getGroqClient() {
  if (!isAiConfigured()) {
    throw new AppError(
      'AI service is not configured. Please set a valid GROQ_API_KEY in backend/.env.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  if (!groqClient) {
    groqClient = new Groq({ apiKey: env.groqApiKey });
  }

  return groqClient;
}

function mapGroqError(err) {
  if (err instanceof AppError) {
    return err;
  }

  const status = err?.status || err?.statusCode;
  const groqErrorCode = err?.error?.error?.code;
  const groqMessage = err?.error?.error?.message;

  if (status === 401 || status === 403) {
    return new AppError(
      'Groq API authentication failed. Please verify GROQ_API_KEY in backend/.env.',
      502,
      'AI_AUTH_ERROR'
    );
  }
  if (status === 429) {
    return new AppError(
      'Groq AI rate limit reached. Please try again in a few seconds.',
      429,
      'AI_RATE_LIMITED'
    );
  }
  if (status === 404 || groqErrorCode === 'model_not_found') {
    return new AppError(
      `Configured Groq model "${env.groqModel}" is not available on this Groq account. Update GROQ_MODEL in backend/.env.`,
      502,
      'AI_MODEL_NOT_FOUND'
    );
  }
  if (status >= 400 && status < 500) {
    return new AppError(
      groqMessage
        ? `Groq rejected the AI request: ${sanitizeText(groqMessage, 250)}`
        : 'AI request could not be processed with the current configuration.',
      502,
      'AI_BAD_REQUEST'
    );
  }

  return new AppError(
    'AI service is temporarily unavailable. Please try again shortly.',
    503,
    'AI_UNAVAILABLE'
  );
}

function parseJsonResponse(content, fallbackKey) {
  try {
    return JSON.parse(content);
  } catch {
    throw new AppError(
      `AI returned an unexpected response format for ${fallbackKey}.`,
      502,
      'AI_INVALID_RESPONSE'
    );
  }
}

async function simplifyText({ text, language = 'en' }) {
  const client = getGroqClient();
  const cleanText = sanitizeText(text, 2000);
  const languageName = LANGUAGE_NAMES[language] || 'English';

  const systemPrompt = [
    'You are an inclusive healthcare accessibility assistant for Accessibility Bridge.',
    'Rewrite hospital or public-service staff instructions into calm, reassuring, plain language.',
    'Use short sentences and clear numbered steps when there are actions to take.',
    'Keep every important detail (like counter numbers, documents needed, or waiting instructions) accurate without inventing new medical advice or locations.',
    `Write the simplified explanation in ${languageName}.`,
    'Respond strictly as JSON with a single key "simplifiedText" (string).',
  ].join(' ');

  try {
    const completion = await client.chat.completions.create({
      model: env.groqModel,
      temperature: 0.2,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Instruction to simplify:\n${cleanText}` },
      ],
    });

    const rawContent = completion?.choices?.[0]?.message?.content || '';
    const parsed = parseJsonResponse(rawContent, 'simplification');
    const simplifiedText = sanitizeText(parsed.simplifiedText, 2000);

    if (!simplifiedText) {
      throw new AppError(
        'AI service returned an empty simplification.',
        502,
        'AI_EMPTY_RESPONSE'
      );
    }

    return {
      simplifiedText,
      language,
      source: 'backend-ai',
      model: env.groqModel,
    };
  } catch (err) {
    throw mapGroqError(err);
  }
}

async function translateText({ text, targetLanguage, sourceLanguage = 'auto' }) {
  const client = getGroqClient();
  const cleanText = sanitizeText(text, 2000);
  const targetName = LANGUAGE_NAMES[targetLanguage] || 'English';
  const sourceInstruction =
    sourceLanguage === 'auto'
      ? 'Detect the source language automatically.'
      : `The source language is ${LANGUAGE_NAMES[sourceLanguage] || sourceLanguage}.`;

  const systemPrompt = [
    'You are a respectful healthcare communication translator for Accessibility Bridge.',
    sourceInstruction,
    `Translate the message accurately and clearly into ${targetName} using calm, polite, everyday wording.`,
    'Do not add extra commentary or medical advice.',
    'Respond strictly as JSON with keys: "translatedText" (string) and "detectedSourceLanguage" (string).',
  ].join(' ');

  try {
    const completion = await client.chat.completions.create({
      model: env.groqModel,
      temperature: 0.1,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: cleanText },
      ],
    });

    const rawContent = completion?.choices?.[0]?.message?.content || '';
    const parsed = parseJsonResponse(rawContent, 'translation');
    const translatedText = sanitizeText(parsed.translatedText, 2000);

    if (!translatedText) {
      throw new AppError(
        'AI service returned an empty translation.',
        502,
        'AI_EMPTY_RESPONSE'
      );
    }

    return {
      translatedText,
      sourceLanguage:
        sourceLanguage === 'auto'
          ? sanitizeText(parsed.detectedSourceLanguage || 'auto', 50)
          : sourceLanguage,
      targetLanguage,
      model: env.groqModel,
    };
  } catch (err) {
    throw mapGroqError(err);
  }
}

async function suggestStaffResponses({ message, category = 'General Assistance', language = 'en' }) {
  const client = getGroqClient();
  const cleanMessage = sanitizeText(message, 1000);
  const cleanCategory = sanitizeText(category, 100);
  const targetName = LANGUAGE_NAMES[language] || 'English';

  const systemPrompt = [
    'You assist hospital reception and support staff using Accessibility Bridge.',
    'Given a patient or visitor request, provide 3 short, calm, empathetic, plain-language response options staff can send immediately.',
    'Avoid medical jargon and avoid promising specific room/counter numbers unless mentioned in the request.',
    `Write all 3 suggested responses in ${targetName}.`,
    'Respond strictly as JSON with a single key "suggestedResponses" containing an array of 3 concise strings.',
  ].join(' ');

  try {
    const completion = await client.chat.completions.create({
      model: env.groqModel,
      temperature: 0.3,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Category: ${cleanCategory}\nVisitor request: ${cleanMessage}`,
        },
      ],
    });

    const rawContent = completion?.choices?.[0]?.message?.content || '';
    const parsed = parseJsonResponse(rawContent, 'suggestedResponses');
    const suggestions = Array.isArray(parsed.suggestedResponses)
      ? parsed.suggestedResponses
          .map((item) => sanitizeText(String(item || ''), 300))
          .filter(Boolean)
          .slice(0, 3)
      : [];

    if (suggestions.length === 0) {
      throw new AppError(
        'AI service returned no suggested responses.',
        502,
        'AI_EMPTY_RESPONSE'
      );
    }

    return {
      suggestedResponses: suggestions,
      language,
      model: env.groqModel,
    };
  } catch (err) {
    throw mapGroqError(err);
  }
}

async function createJsonChatCompletion({
  systemPrompt,
  userPrompt,
  temperature = 0.2,
  maxTokens = 1024,
  contextLabel = 'response',
}) {
  const client = getGroqClient();

  try {
    const completion = await client.chat.completions.create({
      model: env.groqModel,
      temperature,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    const rawContent = completion?.choices?.[0]?.message?.content || '';
    const parsed = parseJsonResponse(rawContent, contextLabel);

    return {
      data: parsed,
      model: env.groqModel,
    };
  } catch (err) {
    throw mapGroqError(err);
  }
}

module.exports = {
  isAiConfigured,
  createJsonChatCompletion,
  simplifyText,
  translateText,
  suggestStaffResponses,
};
