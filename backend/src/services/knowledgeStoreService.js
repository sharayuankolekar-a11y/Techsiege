const fs = require('fs/promises');
const path = require('path');
const { env } = require('../config/env');
const { KNOWLEDGE_LESSONS, QUIZZES_PUBLIC } = require('../data/knowledgeHubData');
const { AppError } = require('../utils/appError');

const DEFAULT_PREFERENCES = Object.freeze({
  simplifiedLanguage: false,
  reducedMotion: false,
  largeText: false,
  audioEnabled: true,
  focusMode: false,
  visualInstructions: true,
  preferredLanguage: 'en',
  preferredLearningPace: 'standard',
});

let storeState = {
  initialized: false,
  sessions: {},
};

// Serialize disk writes so concurrent requests never interleave or corrupt JSON
let writeQueue = Promise.resolve();

function createEmptySessionRecord() {
  return {
    completedLessons: [],
    quizAttempts: [],
    preferences: { ...DEFAULT_PREFERENCES },
    updatedAt: new Date().toISOString(),
  };
}

function getOrCreateSession(sessionId = 'default-session') {
  if (!storeState.sessions[sessionId]) {
    storeState.sessions[sessionId] = createEmptySessionRecord();
  }
  return storeState.sessions[sessionId];
}

async function persistKnowledgeStore() {
  const payload = JSON.stringify(
    {
      sessions: storeState.sessions,
    },
    null,
    2
  );

  writeQueue = writeQueue.then(async () => {
    const dir = path.dirname(env.knowledgeDataFilePath);
    await fs.mkdir(dir, { recursive: true });
    const tempPath = `${env.knowledgeDataFilePath}.tmp`;
    await fs.writeFile(tempPath, payload, 'utf8');
    await fs.rename(tempPath, env.knowledgeDataFilePath);
  });

  await writeQueue;
}

async function initKnowledgeStore() {
  if (storeState.initialized) {
    return;
  }

  try {
    const raw = await fs.readFile(env.knowledgeDataFilePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.sessions === 'object' && parsed.sessions !== null) {
      storeState.sessions = parsed.sessions;
      storeState.initialized = true;
      return;
    }
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn(
        `[KnowledgeStore] Could not read existing store (${err.message}). Initializing empty store.`
      );
    }
  }

  storeState.sessions = {
    'default-session': createEmptySessionRecord(),
  };
  storeState.initialized = true;
  await persistKnowledgeStore();
}

async function ensureInitialized() {
  if (!storeState.initialized) {
    await initKnowledgeStore();
  }
}

function computeProgressSummary(session) {
  const totalLessonsCount = KNOWLEDGE_LESSONS.length;
  const completedLessonsCount = session.completedLessons.length;
  const overallProgressPercentage =
    totalLessonsCount > 0
      ? Math.round((completedLessonsCount / totalLessonsCount) * 100)
      : 0;

  const quizAttemptsCount = session.quizAttempts.length;
  const averageQuizPercentage =
    quizAttemptsCount > 0
      ? Math.round(
          session.quizAttempts.reduce((sum, item) => sum + item.percentage, 0) /
            quizAttemptsCount
        )
      : 0;

  const bestQuizScores = {};
  for (const attempt of session.quizAttempts) {
    const prev = bestQuizScores[attempt.quizId];
    if (!prev || attempt.percentage > prev.percentage) {
      bestQuizScores[attempt.quizId] = {
        quizId: attempt.quizId,
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        recordedAt: attempt.recordedAt,
      };
    }
  }

  return {
    completedLessonsCount,
    totalLessonsCount,
    overallProgressPercentage,
    quizAttemptsCount,
    averageQuizPercentage,
    bestQuizScores,
  };
}

async function getProgress(sessionId = 'default-session') {
  await ensureInitialized();
  const session = getOrCreateSession(sessionId);

  return {
    sessionId,
    scopeNote:
      'Stored per anonymous sessionId because user authentication is not enabled in this backend.',
    completedLessons: session.completedLessons,
    quizAttempts: session.quizAttempts,
    summary: computeProgressSummary(session),
    updatedAt: session.updatedAt,
  };
}

async function recordProgress({ sessionId = 'default-session', lessonId = null, quizAttempt = null }) {
  await ensureInitialized();
  const session = getOrCreateSession(sessionId);

  if (lessonId) {
    const lessonExists = KNOWLEDGE_LESSONS.some((item) => item.id === lessonId);
    if (!lessonExists) {
      throw new AppError(`Lesson "${lessonId}" was not found.`, 404, 'LESSON_NOT_FOUND');
    }

    const alreadyCompleted = session.completedLessons.some(
      (entry) => entry.lessonId === lessonId
    );
    if (!alreadyCompleted) {
      session.completedLessons.push({
        lessonId,
        completedAt: new Date().toISOString(),
      });
    }
  }

  if (quizAttempt) {
    const quizExists = QUIZZES_PUBLIC.some((item) => item.id === quizAttempt.quizId);
    if (!quizExists) {
      throw new AppError(
        `Quiz "${quizAttempt.quizId}" was not found.`,
        404,
        'QUIZ_NOT_FOUND'
      );
    }

    const percentage = Math.round(
      (quizAttempt.score / quizAttempt.totalQuestions) * 100
    );

    session.quizAttempts.push({
      quizId: quizAttempt.quizId,
      score: quizAttempt.score,
      totalQuestions: quizAttempt.totalQuestions,
      percentage,
      recordedAt: new Date().toISOString(),
    });
  }

  session.updatedAt = new Date().toISOString();
  await persistKnowledgeStore();

  return getProgress(sessionId);
}

async function getPreferences(sessionId = 'default-session') {
  await ensureInitialized();
  const session = getOrCreateSession(sessionId);

  return {
    sessionId,
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...(session.preferences || {}),
    },
    updatedAt: session.updatedAt,
  };
}

async function updatePreferences(sessionId = 'default-session', updates = {}) {
  await ensureInitialized();
  const session = getOrCreateSession(sessionId);

  const allowedKeys = Object.keys(DEFAULT_PREFERENCES);
  const nextPreferences = {
    ...DEFAULT_PREFERENCES,
    ...(session.preferences || {}),
  };

  for (const key of allowedKeys) {
    if (updates[key] !== undefined) {
      nextPreferences[key] = updates[key];
    }
  }

  session.preferences = nextPreferences;
  session.updatedAt = new Date().toISOString();
  await persistKnowledgeStore();

  return getPreferences(sessionId);
}

// Helper for isolated testing without touching production data
async function resetKnowledgeStoreForTests() {
  storeState.sessions = {
    'default-session': createEmptySessionRecord(),
  };
  storeState.initialized = true;
  await persistKnowledgeStore();
}

module.exports = {
  DEFAULT_PREFERENCES,
  initKnowledgeStore,
  getProgress,
  recordProgress,
  getPreferences,
  updatePreferences,
  resetKnowledgeStoreForTests,
};
