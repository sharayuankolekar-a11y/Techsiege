const knowledgeAiService = require('../services/knowledgeAiService');
const knowledgeContentService = require('../services/knowledgeContentService');
const knowledgeStoreService = require('../services/knowledgeStoreService');
const ttsService = require('../services/ttsService');

function getCategories(_req, res) {
  const categories = knowledgeContentService.getCategories();
  res.status(200).json({
    success: true,
    data: { categories },
  });
}

function getLessons(req, res) {
  const { category, difficulty, supportMode, search } = req.validated.query;
  const lessons = knowledgeContentService.listLessons({
    category,
    difficulty,
    supportMode,
    search,
  });

  res.status(200).json({
    success: true,
    data: {
      lessons,
      total: lessons.length,
    },
  });
}

function getLesson(req, res) {
  const { id } = req.validated.params;
  const { supportMode } = req.validated.query;
  const lesson = knowledgeContentService.getLessonById(id, { supportMode });

  res.status(200).json({
    success: true,
    data: { lesson },
  });
}

function getCards(req, res) {
  const { category, language } = req.validated.query;
  const cards = knowledgeContentService.listCards({ category, language });

  res.status(200).json({
    success: true,
    data: {
      cards,
      total: cards.length,
    },
  });
}

function getResources(_req, res) {
  const resources = knowledgeContentService.getResources();
  res.status(200).json({
    success: true,
    data: resources,
  });
}

function getQuizzes(req, res) {
  const { category } = req.validated.query;
  const quizzes = knowledgeContentService.listQuizzes({ category });

  res.status(200).json({
    success: true,
    data: {
      quizzes,
      total: quizzes.length,
    },
  });
}

function getQuiz(req, res) {
  const { id } = req.validated.params;
  const quiz = knowledgeContentService.getQuizById(id);

  res.status(200).json({
    success: true,
    data: { quiz },
  });
}

async function submitQuiz(req, res) {
  const { id } = req.validated.params;
  const { answers, sessionId } = req.validated.body;

  const evaluation = knowledgeContentService.scoreQuizSubmission(id, answers);

  const progress = await knowledgeStoreService.recordProgress({
    sessionId,
    quizAttempt: {
      quizId: evaluation.quizId,
      score: evaluation.score,
      totalQuestions: evaluation.totalQuestions,
    },
  });

  res.status(200).json({
    success: true,
    data: {
      ...evaluation,
      progressSummary: progress.summary,
    },
  });
}

async function askAssistant(req, res) {
  const { question, topic, language } = req.validated.body;
  const result = await knowledgeAiService.askLearningQuestion({
    question,
    topic,
    language,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
}

async function simplifyLearningText(req, res) {
  const { text, language } = req.validated.body;
  const result = await knowledgeAiService.simplifyEducationalText({
    text,
    language,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
}

async function generatePractice(req, res) {
  const { lessonId, topic, questionCount, language } = req.validated.body;
  const result = await knowledgeAiService.generatePracticeQuestions({
    lessonId,
    topic,
    questionCount,
    language,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
}

async function getProgress(req, res) {
  const { sessionId } = req.validated.query;
  const progress = await knowledgeStoreService.getProgress(sessionId);

  res.status(200).json({
    success: true,
    data: progress,
  });
}

async function saveProgress(req, res) {
  const { sessionId, lessonId, quizAttempt } = req.validated.body;
  const progress = await knowledgeStoreService.recordProgress({
    sessionId,
    lessonId,
    quizAttempt,
  });

  res.status(200).json({
    success: true,
    data: progress,
  });
}

async function getPreferences(req, res) {
  const { sessionId } = req.validated.query;
  const result = await knowledgeStoreService.getPreferences(sessionId);

  res.status(200).json({
    success: true,
    data: result,
  });
}

async function updatePreferences(req, res) {
  const { sessionId, ...updates } = req.validated.body;
  const result = await knowledgeStoreService.updatePreferences(sessionId, updates);

  res.status(200).json({
    success: true,
    data: result,
  });
}

async function getSpeechAudio(req, res) {
  const { text, lang } = req.validated.query;
  const { buffer, contentType } = await ttsService.synthesizeSpeech({ text, lang });

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.status(200).send(buffer);
}

module.exports = {
  getCategories,
  getLessons,
  getLesson,
  getCards,
  getSpeechAudio,
  getResources,
  getQuizzes,
  getQuiz,
  submitQuiz,
  askAssistant,
  simplifyLearningText,
  generatePractice,
  getProgress,
  saveProgress,
  getPreferences,
  updatePreferences,
};
