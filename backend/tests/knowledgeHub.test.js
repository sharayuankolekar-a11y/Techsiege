const { after, before, describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const TEST_REQUESTS_FILE = path.resolve(__dirname, '../data/test-requests-suite.json');
const TEST_KNOWLEDGE_FILE = path.resolve(__dirname, '../data/test-knowledge-suite.json');

// Isolate test storage before loading env/app
process.env.NODE_ENV = 'test';
process.env.DATA_FILE_PATH = TEST_REQUESTS_FILE;
process.env.KNOWLEDGE_DATA_FILE_PATH = TEST_KNOWLEDGE_FILE;
process.env.RATE_LIMIT_MAX = '1000';
process.env.AI_RATE_LIMIT_MAX = '1000';
process.env.SUPABASE_URL = '';
process.env.SUPABASE_SERVICE_ROLE_KEY = '';
process.env.SUPABASE_SECRET_KEY = '';
process.env.AUTHORIZED_PATIENT_EMAIL = 'patient.test@example.com';
process.env.AUTHORIZED_STAFF_EMAIL = 'staff.test@example.com';

const { app } = require('../src/app');
const authService = require('../src/services/authService');
const groqAiService = require('../src/services/groqAiService');
const ttsService = require('../src/services/ttsService');
const { initStore, resetSession } = require('../src/services/requestService');
const {
  initKnowledgeStore,
  resetKnowledgeStoreForTests,
} = require('../src/services/knowledgeStoreService');
const { AppError } = require('../src/utils/appError');

let server;
let baseUrl;

async function api(route, options = {}) {
  const res = await fetch(`${baseUrl}${route}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body };
}

describe('Accessibility Bridge — Knowledge Hub & Existing Backend Regression Suite', () => {
  before(async () => {
    for (const file of [TEST_REQUESTS_FILE, TEST_KNOWLEDGE_FILE]) {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    await initStore();
    await initKnowledgeStore();

    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    mock.restoreAll();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    for (const file of [TEST_REQUESTS_FILE, TEST_KNOWLEDGE_FILE]) {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
  });

  it('1. Fetches Knowledge Hub categories', async () => {
    const { status, body } = await api('/api/knowledge/categories');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data.categories));
    assert.ok(body.data.categories.some((c) => c.id === 'isl-learning'));
    assert.ok(body.data.categories.some((c) => c.id === 'hospital-communication'));
    assert.ok(body.data.categories.some((c) => c.id === 'visual-cards'));
  });

  it('2. Fetches lessons including ISL, Hospital Communication, and support modes', async () => {
    const { status, body } = await api('/api/knowledge/lessons?supportMode=adhd-friendly');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.lessons.length, 19);
    assert.equal(body.data.lessons[0].activeSupportMode, 'adhd-friendly');
    assert.ok(body.data.lessons[0].pacingGuide.oneActivityAtATime);

    const islOnly = await api('/api/knowledge/lessons?category=isl-learning');
    assert.equal(islOnly.status, 200);
    assert.equal(islOnly.body.data.lessons.length, 12);
    assert.equal(islOnly.body.data.lessons[0].sourceUrl, 'https://islrtc.nic.in');
    assert.equal(islOnly.body.data.lessons[0].mediaUrl, null);
  });

  it('3. Fetches an individual lesson with autism-friendly predictable structure', async () => {
    const { status, body } = await api(
      '/api/knowledge/lessons/isl-help?supportMode=autism-friendly'
    );
    assert.equal(status, 200);
    assert.equal(body.data.lesson.id, 'isl-help');
    assert.equal(body.data.lesson.activeSupportMode, 'autism-friendly');
    assert.ok(Array.isArray(body.data.lesson.pacingGuide.predictableLayout));
  });

  it('4. Rejects nonexistent and malformed/path-traversal lesson IDs', async () => {
    const missing = await api('/api/knowledge/lessons/nonexistent-lesson');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, 'LESSON_NOT_FOUND');

    const traversal = await api('/api/knowledge/lessons/..%2F..%2Fenv');
    assert.equal(traversal.status, 400);
    assert.equal(traversal.body.error.code, 'VALIDATION_ERROR');
  });

  it('5. Fetches all 10 visual communication cards with localization', async () => {
    const { status, body } = await api('/api/knowledge/cards?language=kn');
    assert.equal(status, 200);
    assert.equal(body.data.cards.length, 10);
    assert.ok(body.data.cards.every((c) => c.imageUrl === null && Boolean(c.iconName)));
    assert.ok(body.data.cards.some((c) => c.text === 'I need a break.'));
    assert.ok(body.data.cards[0].localizedText);

    const resData = await api('/api/knowledge/resources');
    assert.equal(resData.status, 200);
    assert.equal(resData.body.data.supportProfiles.adhdFriendly.isDiagnostic, false);
    assert.equal(resData.body.data.supportProfiles.autismFriendly.isDiagnostic, false);
  });

  it('6. Fetches quizzes without exposing answer keys', async () => {
    const listRes = await api('/api/knowledge/quizzes');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.quizzes.length, 3);

    const detailRes = await api('/api/knowledge/quizzes/quiz-isl-basics');
    assert.equal(detailRes.status, 200);
    const quiz = detailRes.body.data.quiz;
    assert.equal(quiz.id, 'quiz-isl-basics');
    for (const q of quiz.questions) {
      assert.equal(q.correctOptionId, undefined);
      assert.equal(q.explanation, undefined);
      assert.ok(q.options.length >= 2);
    }
  });

  it('7. Submits correct quiz answers and computes 100% score on backend', async () => {
    await resetKnowledgeStoreForTests();
    const { status, body } = await api('/api/knowledge/quizzes/quiz-isl-basics/submit', {
      method: 'POST',
      body: JSON.stringify({
        sessionId: 'quiz-session',
        answers: [
          { questionId: 'q1', selectedOptionId: 'a' },
          { questionId: 'q2', selectedOptionId: 'b' },
          { questionId: 'q3', selectedOptionId: 'c' },
          { questionId: 'q4', selectedOptionId: 'a' },
        ],
      }),
    });

    assert.equal(status, 200);
    assert.equal(body.data.score, 4);
    assert.equal(body.data.totalQuestions, 4);
    assert.equal(body.data.percentage, 100);
    assert.equal(body.data.results.length, 4);
    assert.equal(body.data.progressSummary.quizAttemptsCount, 1);
  });

  it('8. Submits incorrect quiz answers and computes partial score', async () => {
    const { status, body } = await api('/api/knowledge/quizzes/quiz-isl-basics/submit', {
      method: 'POST',
      body: JSON.stringify({
        sessionId: 'quiz-session-2',
        answers: { q1: 'b', q2: 'a', q3: 'c', q4: 'b' },
      }),
    });

    assert.equal(status, 200);
    assert.equal(body.data.score, 1);
    assert.equal(body.data.totalQuestions, 4);
    assert.equal(body.data.percentage, 25);
  });

  it('9. Rejects invalid, incomplete, unknown-option, and nonexistent quiz submissions', async () => {
    const incomplete = await api('/api/knowledge/quizzes/quiz-isl-basics/submit', {
      method: 'POST',
      body: JSON.stringify({ answers: [{ questionId: 'q1', selectedOptionId: 'a' }] }),
    });
    assert.equal(incomplete.status, 400);
    assert.equal(incomplete.body.error.code, 'INCOMPLETE_QUIZ_SUBMISSION');

    const badOption = await api('/api/knowledge/quizzes/quiz-isl-basics/submit', {
      method: 'POST',
      body: JSON.stringify({
        answers: [
          { questionId: 'q1', selectedOptionId: 'z' },
          { questionId: 'q2', selectedOptionId: 'b' },
          { questionId: 'q3', selectedOptionId: 'c' },
          { questionId: 'q4', selectedOptionId: 'a' },
        ],
      }),
    });
    assert.equal(badOption.status, 400);
    assert.equal(badOption.body.error.code, 'INVALID_QUIZ_OPTION');

    const missingQuiz = await api('/api/knowledge/quizzes/nonexistent-quiz/submit', {
      method: 'POST',
      body: JSON.stringify({ answers: [{ questionId: 'q1', selectedOptionId: 'a' }] }),
    });
    assert.equal(missingQuiz.status, 404);
    assert.equal(missingQuiz.body.error.code, 'QUIZ_NOT_FOUND');
  });

  it('10. Handles AI assistant valid requests (/ask, /simplify, /practice) via mocked Groq', async () => {
    const stub = mock.method(
      groqAiService,
      'createJsonChatCompletion',
      async ({ contextLabel }) => {
        if (contextLabel === 'knowledgeAsk') {
          return {
            model: 'mock-groq-model',
            data: {
              answer: 'Practice 3 to 5 ISL signs at a time using ISLRTC resources.',
              keySteps: ['Open islrtc.nic.in', 'Review one topic slowly'],
              safetyNotice: 'Educational guidance only.',
            },
          };
        }
        if (contextLabel === 'knowledgeSimplify') {
          return {
            model: 'mock-groq-model',
            data: {
              simplifiedText: '1. Go to the front desk.\n2. Show your pass.',
              steps: ['Go to the front desk.', 'Show your pass.'],
            },
          };
        }
        return {
          model: 'mock-groq-model',
          data: {
            questions: [
              {
                prompt: 'Which portal hosts official ISL videos?',
                options: ['ISLRTC', 'Random blog', 'None'],
                correctIndex: 0,
                hint: 'Starts with I',
              },
            ],
          },
        };
      }
    );

    try {
      const askRes = await api('/api/knowledge/ask', {
        method: 'POST',
        body: JSON.stringify({
          question: 'How do I practice ISL politely?',
          language: 'en',
        }),
      });
      assert.equal(askRes.status, 200);
      assert.equal(askRes.body.data.source, 'backend-ai');
      assert.equal(askRes.body.data.emergencyEscalated, false);

      // Emergency safety guard check (does not even need AI)
      const emergencyRes = await api('/api/knowledge/ask', {
        method: 'POST',
        body: JSON.stringify({
          question: 'Someone has severe chest pain and cannot breathe!',
          language: 'en',
        }),
      });
      assert.equal(emergencyRes.status, 200);
      assert.equal(emergencyRes.body.data.emergencyEscalated, true);
      assert.equal(emergencyRes.body.data.source, 'safety-guard');

      const simplifyRes = await api('/api/knowledge/simplify', {
        method: 'POST',
        body: JSON.stringify({
          text: 'Please proceed to the outpatient registration desk.',
          language: 'en',
        }),
      });
      assert.equal(simplifyRes.status, 200);
      assert.ok(simplifyRes.body.data.simplifiedText.includes('1.'));

      const practiceRes = await api('/api/knowledge/practice', {
        method: 'POST',
        body: JSON.stringify({
          lessonId: 'isl-help',
          questionCount: 1,
          language: 'en',
        }),
      });
      assert.equal(practiceRes.status, 200);
      assert.equal(practiceRes.body.data.questions.length, 1);
    } finally {
      stub.mock.restore();
    }
  });

  it('11. Rejects invalid AI assistant requests', async () => {
    const emptyAsk = await api('/api/knowledge/ask', {
      method: 'POST',
      body: JSON.stringify({ question: ' ' }),
    });
    assert.equal(emptyAsk.status, 400);
    assert.equal(emptyAsk.body.error.code, 'VALIDATION_ERROR');

    const badPractice = await api('/api/knowledge/practice', {
      method: 'POST',
      body: JSON.stringify({ questionCount: 2 }),
    });
    assert.equal(badPractice.status, 400);
  });

  it('12. Handles Groq AI service failures gracefully without mocking AI answers', async () => {
    const stub = mock.method(groqAiService, 'createJsonChatCompletion', async () => {
      throw new AppError(
        'AI service is temporarily unavailable. Please try again shortly.',
        503,
        'AI_UNAVAILABLE'
      );
    });

    try {
      const res = await api('/api/knowledge/ask', {
        method: 'POST',
        body: JSON.stringify({
          question: 'Explain how to ask for water in a clinic.',
          language: 'en',
        }),
      });
      assert.equal(res.status, 503);
      assert.equal(res.body.success, false);
      assert.equal(res.body.error.code, 'AI_UNAVAILABLE');
    } finally {
      stub.mock.restore();
    }
  });

  it('13 & 14. Saves and retrieves learning progress without duplicate lessons', async () => {
    const first = await api('/api/knowledge/progress', {
      method: 'POST',
      body: JSON.stringify({
        sessionId: 'learner-1',
        lessonId: 'isl-help',
      }),
    });
    assert.equal(first.status, 200);
    assert.equal(first.body.data.summary.completedLessonsCount, 1);

    // Duplicate completion should not double count
    const duplicate = await api('/api/knowledge/progress', {
      method: 'POST',
      body: JSON.stringify({
        sessionId: 'learner-1',
        lessonId: 'isl-help',
      }),
    });
    assert.equal(duplicate.status, 200);
    assert.equal(duplicate.body.data.summary.completedLessonsCount, 1);

    // Invalid lessonId rejected
    const badLesson = await api('/api/knowledge/progress', {
      method: 'POST',
      body: JSON.stringify({
        sessionId: 'learner-1',
        lessonId: 'does-not-exist',
      }),
    });
    assert.equal(badLesson.status, 404);

    // Retrieve progress
    const fetched = await api('/api/knowledge/progress?sessionId=learner-1');
    assert.equal(fetched.status, 200);
    assert.equal(fetched.body.data.completedLessons[0].lessonId, 'isl-help');
    assert.equal(fetched.body.data.summary.totalLessonsCount, 19);
  });

  it('15 & 16. Saves and retrieves accessibility & learning preferences', async () => {
    const initial = await api('/api/knowledge/preferences?sessionId=pref-user');
    assert.equal(initial.status, 200);
    assert.equal(initial.body.data.preferences.preferredLanguage, 'en');

    const updated = await api('/api/knowledge/preferences', {
      method: 'PUT',
      body: JSON.stringify({
        sessionId: 'pref-user',
        simplifiedLanguage: true,
        reducedMotion: true,
        largeText: true,
        audioEnabled: false,
        focusMode: true,
        visualInstructions: true,
        preferredLanguage: 'kn',
        preferredLearningPace: 'bite-sized',
      }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.preferences.focusMode, true);
    assert.equal(updated.body.data.preferences.preferredLanguage, 'kn');

    const fetched = await api('/api/knowledge/preferences?sessionId=pref-user');
    assert.equal(fetched.status, 200);
    assert.equal(fetched.body.data.preferences.reducedMotion, true);
    assert.equal(fetched.body.data.preferences.preferredLearningPace, 'bite-sized');
  });

  it('17. Rejects invalid preference values and unknown/diagnostic fields', async () => {
    const badType = await api('/api/knowledge/preferences', {
      method: 'PUT',
      body: JSON.stringify({
        simplifiedLanguage: 'yes',
      }),
    });
    assert.equal(badType.status, 400);
    assert.equal(badType.body.error.code, 'VALIDATION_ERROR');

    const extraDiagnosticField = await api('/api/knowledge/preferences', {
      method: 'PUT',
      body: JSON.stringify({
        focusMode: true,
        hasAdhd: true,
      }),
    });
    assert.equal(extraDiagnosticField.status, 400);
  });

  it('18 & 19. Rejects missing required fields and oversized inputs', async () => {
    const missingFields = await api('/api/knowledge/progress', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    assert.equal(missingFields.status, 400);

    const oversized = await api('/api/knowledge/ask', {
      method: 'POST',
      body: JSON.stringify({
        question: 'a'.repeat(1500),
      }),
    });
    assert.equal(oversized.status, 400);
    assert.equal(oversized.body.error.code, 'VALIDATION_ERROR');
  });

  it('20. Preserves all existing backend endpoints (/api/health, /api/options, /api/requests)', async () => {
    const verifyStub = mock.method(authService, 'verifyAccessToken', async (token) => {
      if (token === 'patient-token') {
        return {
          id: '11111111-1111-4111-8111-111111111111',
          email: 'patient.test@example.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Patient Demo' },
        };
      }
      if (token === 'staff-token') {
        return {
          id: '22222222-2222-4222-8222-222222222222',
          email: 'staff.test@example.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Staff Demo' },
        };
      }
      throw new AppError('Invalid token', 401, 'INVALID_AUTH_TOKEN');
    });

    try {
      await resetSession({
        id: '22222222-2222-4222-8222-222222222222',
        role: 'staff',
      });

      const health = await api('/api/health');
      assert.equal(health.status, 200);
      assert.equal(health.body.status, 'ok');

      const options = await api('/api/options');
      assert.equal(options.status, 200);
      assert.equal(options.body.data.communicationOptions.length, 8);

      // Unauthenticated requests to protected communication endpoints must be rejected
      const unauthList = await api('/api/requests');
      assert.equal(unauthList.status, 401);

      const staffList = await api('/api/requests', {
        headers: { Authorization: 'Bearer staff-token' },
      });
      assert.equal(staffList.status, 200);
      assert.equal(staffList.body.data.requests[0].id, 'REQ-1042');

      const created = await api('/api/requests', {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          selectedPictograms: ['need-water'],
          customMessage: 'At waiting bay 1',
          language: 'en',
        }),
      });
      assert.equal(created.status, 201);
      assert.equal(created.body.data.request.id, 'REQ-1043');

      const responded = await api('/api/requests/REQ-1043/respond', {
        method: 'PATCH',
        headers: { Authorization: 'Bearer staff-token' },
        body: JSON.stringify({ staffResponse: 'Water is on the way.' }),
      });
      assert.equal(responded.status, 200);
      assert.equal(responded.body.data.request.status, 'responded');

      const existingAiStub = mock.method(groqAiService, 'simplifyText', async ({ text }) => ({
        simplifiedText: `1. ${text}`,
        language: 'en',
        source: 'backend-ai',
        model: 'mock-groq-model',
      }));
      try {
        const existingAi = await api('/api/ai/simplify', {
          method: 'POST',
          body: JSON.stringify({ text: 'Please go to counter 2.' }),
        });
        assert.equal(existingAi.status, 200);
        assert.equal(existingAi.body.simplifiedText, '1. Please go to counter 2.');
      } finally {
        existingAiStub.mock.restore();
      }
    } finally {
      verifyStub.mock.restore();
    }
  });

  it('21. Validates and serves TTS audio for Kannada, Hindi, and English via /api/knowledge/tts', async () => {
    const badLang = await api('/api/knowledge/tts?lang=fr&text=Bonjour');
    assert.equal(badLang.status, 400);
    assert.equal(badLang.body.error.code, 'VALIDATION_ERROR');

    const emptyText = await api('/api/knowledge/tts?lang=kn&text=%20%20');
    assert.equal(emptyText.status, 400);
    assert.equal(emptyText.body.error.code, 'VALIDATION_ERROR');

    const blockedClinical = await api(
      `/api/knowledge/tts?lang=en&text=${encodeURIComponent(
        'Patient has chest pain and requires urgent cardiology consult'
      )}`
    );
    assert.equal(blockedClinical.status, 403);
    assert.equal(blockedClinical.body.error.code, 'TTS_FORBIDDEN_CONTENT');

    const fakeMp3 = Buffer.from('ID3-mock-kannada-audio-bytes-0001');
    const ttsStub = mock.method(ttsService, 'synthesizeSpeech', async ({ text, lang }) => {
      assert.equal(lang, 'kn');
      assert.equal(text, 'ನನಗೆ ನೀರು ಬೇಕು.');
      return { buffer: fakeMp3, contentType: 'audio/mpeg', cached: false };
    });

    try {
      const res = await fetch(
        `${baseUrl}/api/knowledge/tts?lang=kn&text=${encodeURIComponent('ನನಗೆ ನೀರು ಬೇಕು.')}`
      );
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('content-type'), 'audio/mpeg');
      assert.equal(res.headers.get('cache-control'), 'no-store');
      assert.equal(res.headers.get('cross-origin-resource-policy'), 'cross-origin');
      const arr = Buffer.from(await res.arrayBuffer());
      assert.equal(arr.toString(), fakeMp3.toString());
    } finally {
      ttsStub.mock.restore();
    }
  });
});
