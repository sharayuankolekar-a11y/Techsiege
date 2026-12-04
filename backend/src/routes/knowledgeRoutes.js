const express = require('express');
const knowledgeController = require('../controllers/knowledgeController');
const { aiRateLimiter } = require('../middleware/rateLimiter');
const { validateRequest } = require('../middleware/validateRequest');
const {
  aiAskSchema,
  aiPracticeSchema,
  aiSimplifyKnowledgeSchema,
  getLessonQuerySchema,
  idParamSchema,
  listCardsQuerySchema,
  ttsQuerySchema,
  listLessonsQuerySchema,
  listQuizzesQuerySchema,
  saveProgressSchema,
  sessionQuerySchema,
  submitQuizSchema,
  updatePreferencesSchema,
} = require('../validators/knowledgeValidators');

const router = express.Router();

// Module 1: Knowledge Hub Learning Content
router.get('/categories', knowledgeController.getCategories);

router.get(
  '/lessons',
  validateRequest({ query: listLessonsQuerySchema }),
  knowledgeController.getLessons
);

router.get(
  '/lessons/:id',
  validateRequest({ params: idParamSchema, query: getLessonQuerySchema }),
  knowledgeController.getLesson
);

router.get(
  '/cards',
  validateRequest({ query: listCardsQuerySchema }),
  knowledgeController.getCards
);

router.get(
  '/tts',
  validateRequest({ query: ttsQuerySchema }),
  knowledgeController.getSpeechAudio
);

router.get('/resources', knowledgeController.getResources);

// Module 2: Quizzes
router.get(
  '/quizzes',
  validateRequest({ query: listQuizzesQuerySchema }),
  knowledgeController.getQuizzes
);

router.get(
  '/quizzes/:id',
  validateRequest({ params: idParamSchema }),
  knowledgeController.getQuiz
);

router.post(
  '/quizzes/:id/submit',
  validateRequest({ params: idParamSchema, body: submitQuizSchema }),
  knowledgeController.submitQuiz
);

// Module 3: AI Learning Assistant (reuses existing Groq service + AI rate limiter)
router.post(
  '/ask',
  aiRateLimiter,
  validateRequest({ body: aiAskSchema }),
  knowledgeController.askAssistant
);

router.post(
  '/simplify',
  aiRateLimiter,
  validateRequest({ body: aiSimplifyKnowledgeSchema }),
  knowledgeController.simplifyLearningText
);

router.post(
  '/practice',
  aiRateLimiter,
  validateRequest({ body: aiPracticeSchema }),
  knowledgeController.generatePractice
);

// Module 4: Learning Progress Tracking
router.get(
  '/progress',
  validateRequest({ query: sessionQuerySchema }),
  knowledgeController.getProgress
);

router.post(
  '/progress',
  validateRequest({ body: saveProgressSchema }),
  knowledgeController.saveProgress
);

// Module 5: Accessibility & Learning Preferences
router.get(
  '/preferences',
  validateRequest({ query: sessionQuerySchema }),
  knowledgeController.getPreferences
);

router.put(
  '/preferences',
  validateRequest({ body: updatePreferencesSchema }),
  knowledgeController.updatePreferences
);

module.exports = router;
