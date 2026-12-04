const {
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_LESSONS,
  KNOWLEDGE_RESOURCES,
  QUIZZES_PUBLIC,
  QUIZ_ANSWER_KEYS,
  VISUAL_COMMUNICATION_CARDS,
} = require('../data/knowledgeHubData');
const { AppError } = require('../utils/appError');

function formatLessonForSupportMode(lesson, supportMode = 'standard') {
  if (supportMode === 'adhd-friendly') {
    return {
      ...lesson,
      activeSupportMode: 'adhd-friendly',
      pacingGuide: {
        oneActivityAtATime: true,
        estimatedMinutes: lesson.estimatedMinutes,
        suggestedBreakAfterLesson: true,
        microTasks: lesson.microTasks || [],
      },
    };
  }

  if (supportMode === 'autism-friendly') {
    return {
      ...lesson,
      activeSupportMode: 'autism-friendly',
      pacingGuide: {
        predictableLayout: [
          'Goal',
          'Step-by-Step Instructions',
          'Visual Cue',
          'Sensory & Pacing Tip',
        ],
        predictableStructure: lesson.predictableStructure || null,
      },
    };
  }

  return {
    ...lesson,
    activeSupportMode: 'standard',
  };
}

function getCategories() {
  return KNOWLEDGE_CATEGORIES;
}

function listLessons({ category, difficulty, supportMode = 'standard', search } = {}) {
  let lessons = KNOWLEDGE_LESSONS;

  if (category) {
    lessons = lessons.filter((item) => item.category === category);
  }
  if (difficulty) {
    lessons = lessons.filter((item) => item.difficultyLevel === difficulty);
  }
  if (search) {
    const q = search.toLowerCase();
    lessons = lessons.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }

  return lessons.map((lesson) => formatLessonForSupportMode(lesson, supportMode));
}

function getLessonById(id, { supportMode = 'standard' } = {}) {
  const lesson = KNOWLEDGE_LESSONS.find((item) => item.id === id);
  if (!lesson) {
    throw new AppError(`Lesson "${id}" was not found.`, 404, 'LESSON_NOT_FOUND');
  }
  return formatLessonForSupportMode(lesson, supportMode);
}

function listCards({ category, language } = {}) {
  let cards = VISUAL_COMMUNICATION_CARDS;

  if (category) {
    const normalized = category.toLowerCase();
    cards = cards.filter((card) => card.category.toLowerCase() === normalized);
  }

  return cards.map((card) => ({
    ...card,
    ...(language && card.translations?.[language]
      ? { localizedText: card.translations[language] }
      : {}),
  }));
}

function getResources() {
  return KNOWLEDGE_RESOURCES;
}

function listQuizzes({ category } = {}) {
  let quizzes = QUIZZES_PUBLIC;

  if (category) {
    quizzes = quizzes.filter((quiz) => quiz.category === category);
  }

  // Strip nothing extra needed; QUIZZES_PUBLIC contains zero answer keys
  return quizzes.map((quiz) => ({
    ...quiz,
    questionCount: quiz.questions.length,
  }));
}

function getQuizById(id) {
  const quiz = QUIZZES_PUBLIC.find((item) => item.id === id);
  if (!quiz) {
    throw new AppError(`Quiz "${id}" was not found.`, 404, 'QUIZ_NOT_FOUND');
  }
  return {
    ...quiz,
    questionCount: quiz.questions.length,
  };
}

function buildQuizFeedback(percentage) {
  if (percentage === 100) {
    return 'Excellent work! You answered every question correctly.';
  }
  if (percentage >= 70) {
    return 'Great job! You have a solid grasp of these communication basics.';
  }
  if (percentage >= 40) {
    return 'Good effort! Review the lesson steps and try again whenever you are ready.';
  }
  return 'Keep practicing at your own pace—every step helps build confidence.';
}

function scoreQuizSubmission(quizId, submittedAnswers) {
  const quiz = QUIZZES_PUBLIC.find((item) => item.id === quizId);
  const answerKey = QUIZ_ANSWER_KEYS[quizId];

  if (!quiz || !answerKey) {
    throw new AppError(`Quiz "${quizId}" was not found.`, 404, 'QUIZ_NOT_FOUND');
  }

  const questionMap = new Map(quiz.questions.map((q) => [q.id, q]));
  const seenQuestions = new Set();

  for (const item of submittedAnswers) {
    const question = questionMap.get(item.questionId);
    if (!question) {
      throw new AppError(
        `Question "${item.questionId}" does not belong to quiz "${quizId}".`,
        400,
        'INVALID_QUIZ_QUESTION'
      );
    }

    if (seenQuestions.has(item.questionId)) {
      throw new AppError(
        `Duplicate answer submitted for question "${item.questionId}".`,
        400,
        'DUPLICATE_QUIZ_ANSWER'
      );
    }
    seenQuestions.add(item.questionId);

    const validOptionIds = new Set(question.options.map((opt) => opt.id));
    if (!validOptionIds.has(item.selectedOptionId)) {
      throw new AppError(
        `Option "${item.selectedOptionId}" is not valid for question "${item.questionId}".`,
        400,
        'INVALID_QUIZ_OPTION'
      );
    }
  }

  if (seenQuestions.size !== quiz.questions.length) {
    throw new AppError(
      `Please answer all ${quiz.questions.length} questions before submitting.`,
      400,
      'INCOMPLETE_QUIZ_SUBMISSION'
    );
  }

  let score = 0;
  const results = submittedAnswers.map((item) => {
    const key = answerKey[item.questionId];
    const isCorrect = key.correctOptionId === item.selectedOptionId;
    if (isCorrect) {
      score += 1;
    }

    return {
      questionId: item.questionId,
      selectedOptionId: item.selectedOptionId,
      correctOptionId: key.correctOptionId,
      isCorrect,
      explanation: key.explanation,
    };
  });

  const totalQuestions = quiz.questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);

  return {
    quizId,
    quizTitle: quiz.title,
    score,
    totalQuestions,
    percentage,
    feedback: buildQuizFeedback(percentage),
    results,
  };
}

module.exports = {
  getCategories,
  listLessons,
  getLessonById,
  listCards,
  getResources,
  listQuizzes,
  getQuizById,
  scoreQuizSubmission,
};
