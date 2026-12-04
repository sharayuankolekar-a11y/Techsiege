const { z } = require('zod');

const VALID_LANGUAGES = ['en', 'kn', 'hi'];

const simplifyTextSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Text to simplify is required.')
    .max(2000, 'Text cannot exceed 2000 characters.'),
  language: z.enum(VALID_LANGUAGES).optional().default('en'),
  requestId: z
    .string()
    .trim()
    .max(50)
    .regex(/^[A-Za-z0-9_-]+$/, 'Invalid requestId format.')
    .optional(),
});

const translateTextSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Text to translate is required.')
    .max(2000, 'Text cannot exceed 2000 characters.'),
  targetLanguage: z.enum(VALID_LANGUAGES),
  sourceLanguage: z.enum(['auto', ...VALID_LANGUAGES]).optional().default('auto'),
});

const suggestResponseSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Visitor message is required.')
    .max(1000, 'Message cannot exceed 1000 characters.'),
  category: z.string().trim().max(100).optional().default('General Assistance'),
  language: z.enum(VALID_LANGUAGES).optional().default('en'),
});

module.exports = {
  simplifyTextSchema,
  translateTextSchema,
  suggestResponseSchema,
};
