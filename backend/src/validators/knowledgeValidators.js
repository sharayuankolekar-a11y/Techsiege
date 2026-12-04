const { z } = require('zod');

const VALID_LANGUAGES = ['en', 'kn', 'hi'];
const VALID_LEARNING_PACES = ['standard', 'bite-sized', 'step-by-step'];
const VALID_SUPPORT_MODES = ['standard', 'adhd-friendly', 'autism-friendly'];
const SAFE_ID_REGEX = /^[a-z0-9-]+$/;
const SAFE_SESSION_ID_REGEX = /^[A-Za-z0-9_-]{1,64}$/;

const idParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, 'ID is required.')
    .max(80, 'ID is too long.')
    .regex(SAFE_ID_REGEX, 'ID contains invalid characters.'),
});

const listLessonsQuerySchema = z.object({
  category: z
    .string()
    .trim()
    .max(80)
    .regex(SAFE_ID_REGEX, 'Invalid category filter.')
    .optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  supportMode: z.enum(VALID_SUPPORT_MODES).optional().default('standard'),
  search: z.string().trim().max(150).optional(),
});

const getLessonQuerySchema = z.object({
  supportMode: z.enum(VALID_SUPPORT_MODES).optional().default('standard'),
});

const listCardsQuerySchema = z.object({
  category: z.string().trim().max(80).optional(),
  language: z.enum(VALID_LANGUAGES).optional(),
});

const ttsQuerySchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Text is required.')
    .max(300, 'Text cannot exceed 300 characters.'),
  lang: z.enum(VALID_LANGUAGES).optional().default('en'),
});

const listQuizzesQuerySchema = z.object({
  category: z
    .string()
    .trim()
    .max(80)
    .regex(SAFE_ID_REGEX, 'Invalid category filter.')
    .optional(),
});

const quizAnswerItemSchema = z.object({
  questionId: z
    .string()
    .trim()
    .min(1, 'questionId is required.')
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/, 'Invalid questionId.'),
  selectedOptionId: z
    .string()
    .trim()
    .min(1, 'selectedOptionId is required.')
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/, 'Invalid selectedOptionId.'),
});

const submitQuizSchema = z
  .object({
    answers: z.union([
      z.array(quizAnswerItemSchema).min(1, 'At least one answer is required.').max(50),
      z.record(z.string().trim().min(1), z.string().trim().min(1)),
    ]),
    sessionId: z
      .string()
      .trim()
      .regex(SAFE_SESSION_ID_REGEX, 'Invalid sessionId format.')
      .optional(),
  })
  .transform((data) => {
    const normalizedAnswers = Array.isArray(data.answers)
      ? data.answers
      : Object.entries(data.answers).map(([questionId, selectedOptionId]) => ({
          questionId: questionId.trim(),
          selectedOptionId: selectedOptionId.trim(),
        }));
    return {
      answers: normalizedAnswers,
      sessionId: data.sessionId || 'default-session',
    };
  })
  .refine((data) => data.answers.length > 0, {
    path: ['answers'],
    message: 'Answers cannot be empty.',
  });

const aiAskSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, 'Question must be at least 2 characters.')
    .max(1000, 'Question cannot exceed 1000 characters.'),
  topic: z.string().trim().max(120).optional(),
  language: z.enum(VALID_LANGUAGES).optional().default('en'),
});

const aiSimplifyKnowledgeSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Text to simplify is required.')
    .max(2000, 'Text cannot exceed 2000 characters.'),
  language: z.enum(VALID_LANGUAGES).optional().default('en'),
});

const aiPracticeSchema = z
  .object({
    lessonId: z
      .string()
      .trim()
      .max(80)
      .regex(SAFE_ID_REGEX, 'Invalid lessonId.')
      .optional(),
    topic: z.string().trim().min(2).max(200).optional(),
    questionCount: z.number().int().min(1).max(5).optional().default(3),
    language: z.enum(VALID_LANGUAGES).optional().default('en'),
  })
  .superRefine((data, ctx) => {
    if (!data.lessonId && !data.topic) {
      ctx.addIssue({
        code: 'custom',
        path: ['topic'],
        message: 'Provide either lessonId or topic to generate practice questions.',
      });
    }
  });

const sessionQuerySchema = z.object({
  sessionId: z
    .string()
    .trim()
    .regex(SAFE_SESSION_ID_REGEX, 'Invalid sessionId format.')
    .optional()
    .default('default-session'),
});

const saveProgressSchema = z
  .object({
    sessionId: z
      .string()
      .trim()
      .regex(SAFE_SESSION_ID_REGEX, 'Invalid sessionId format.')
      .optional()
      .default('default-session'),
    lessonId: z
      .string()
      .trim()
      .max(80)
      .regex(SAFE_ID_REGEX, 'Invalid lessonId.')
      .optional(),
    completedLessonId: z
      .string()
      .trim()
      .max(80)
      .regex(SAFE_ID_REGEX, 'Invalid completedLessonId.')
      .optional(),
    quizAttempt: z
      .object({
        quizId: z
          .string()
          .trim()
          .min(1, 'quizId is required.')
          .max(80)
          .regex(SAFE_ID_REGEX, 'Invalid quizId.'),
        score: z.number().int().min(0).max(100),
        totalQuestions: z.number().int().min(1).max(100),
      })
      .strict()
      .refine((attempt) => attempt.score <= attempt.totalQuestions, {
        path: ['score'],
        message: 'Quiz score cannot exceed totalQuestions.',
      })
      .optional(),
  })
  .strict()
  .transform((data) => ({
    sessionId: data.sessionId,
    lessonId: data.lessonId || data.completedLessonId || null,
    quizAttempt: data.quizAttempt || null,
  }))
  .refine((data) => Boolean(data.lessonId || data.quizAttempt), {
    path: ['lessonId'],
    message: 'Provide either lessonId (or completedLessonId) or quizAttempt.',
  });

const updatePreferencesSchema = z
  .object({
    sessionId: z
      .string()
      .trim()
      .regex(SAFE_SESSION_ID_REGEX, 'Invalid sessionId format.')
      .optional()
      .default('default-session'),
    simplifiedLanguage: z.boolean().optional(),
    reducedMotion: z.boolean().optional(),
    largeText: z.boolean().optional(),
    audioEnabled: z.boolean().optional(),
    focusMode: z.boolean().optional(),
    visualInstructions: z.boolean().optional(),
    preferredLanguage: z.enum(VALID_LANGUAGES).optional(),
    preferredLearningPace: z.enum(VALID_LEARNING_PACES).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.simplifiedLanguage !== undefined ||
      data.reducedMotion !== undefined ||
      data.largeText !== undefined ||
      data.audioEnabled !== undefined ||
      data.focusMode !== undefined ||
      data.visualInstructions !== undefined ||
      data.preferredLanguage !== undefined ||
      data.preferredLearningPace !== undefined,
    {
      path: ['preferences'],
      message: 'Provide at least one accessibility or learning preference setting to update.',
    }
  );

module.exports = {
  idParamSchema,
  listLessonsQuerySchema,
  getLessonQuerySchema,
  listCardsQuerySchema,
  ttsQuerySchema,
  listQuizzesQuerySchema,
  submitQuizSchema,
  aiAskSchema,
  aiSimplifyKnowledgeSchema,
  aiPracticeSchema,
  sessionQuerySchema,
  saveProgressSchema,
  updatePreferencesSchema,
};
