const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const SESSION_STORAGE_KEY = 'ab_knowledge_session_id';

export function getKnowledgeSessionId() {
  if (typeof window === 'undefined') {
    return 'default-session';
  }

  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[A-Za-z0-9_-]{1,64}$/.test(existing)) {
      return existing;
    }

    const generated = `visitor_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    window.localStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return 'default-session';
  }
}

async function requestJson(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(
      `Unable to reach the Knowledge Hub backend at ${API_BASE_URL}. Please make sure the backend server is running on port 5000.`
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`Unexpected response from server (HTTP ${response.status}).`);
  }

  if (!response.ok || payload?.success === false) {
    const baseMessage =
      payload?.error?.message || `Request failed with status ${response.status}.`;
    const firstDetail = payload?.error?.details?.[0]?.message;
    const message = firstDetail ? `${baseMessage} (${firstDetail})` : baseMessage;
    const error = new Error(message);
    error.code = payload?.error?.code || 'API_ERROR';
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function fetchCategories() {
  const res = await requestJson('/api/knowledge/categories');
  return res.data.categories;
}

export async function fetchLessons({ category, difficulty, supportMode, search } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (difficulty) params.set('difficulty', difficulty);
  if (supportMode) params.set('supportMode', supportMode);
  if (search && search.trim()) params.set('search', search.trim());

  const query = params.toString();
  const res = await requestJson(`/api/knowledge/lessons${query ? `?${query}` : ''}`);
  return res.data;
}

export async function fetchLessonById(id, { supportMode = 'standard' } = {}) {
  const params = new URLSearchParams();
  if (supportMode) params.set('supportMode', supportMode);
  const res = await requestJson(
    `/api/knowledge/lessons/${encodeURIComponent(id)}?${params.toString()}`
  );
  return res.data.lesson;
}

export async function fetchCards({ category, language } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (language) params.set('language', language);

  const query = params.toString();
  const res = await requestJson(`/api/knowledge/cards${query ? `?${query}` : ''}`);
  return res.data;
}

export async function fetchResources() {
  const res = await requestJson('/api/knowledge/resources');
  return res.data;
}

export async function fetchQuizzes({ category } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  const query = params.toString();
  const res = await requestJson(`/api/knowledge/quizzes${query ? `?${query}` : ''}`);
  return res.data.quizzes;
}

export async function fetchQuizById(id) {
  const res = await requestJson(`/api/knowledge/quizzes/${encodeURIComponent(id)}`);
  return res.data.quiz;
}

export async function submitQuizAnswers(quizId, { answers, sessionId }) {
  const res = await requestJson(`/api/knowledge/quizzes/${encodeURIComponent(quizId)}/submit`, {
    method: 'POST',
    body: JSON.stringify({
      answers,
      sessionId: sessionId || getKnowledgeSessionId(),
    }),
  });
  return res.data;
}

export async function askLearningAssistant({ question, topic, language = 'en' }) {
  const body = {
    question,
    language,
    ...(topic && topic.trim() ? { topic: topic.trim() } : {}),
  };

  const res = await requestJson('/api/knowledge/ask', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return res.data;
}

export async function simplifyKnowledgeText({ text, language = 'en' }) {
  const res = await requestJson('/api/knowledge/simplify', {
    method: 'POST',
    body: JSON.stringify({ text, language }),
  });
  return res.data;
}

export async function simplifyExistingAiText({ text, language = 'en' }) {
  const res = await requestJson('/api/ai/simplify', {
    method: 'POST',
    body: JSON.stringify({ text, language }),
  });
  return res;
}

export async function generatePracticeQuestions({
  lessonId,
  topic,
  questionCount = 3,
  language = 'en',
}) {
  const body = {
    questionCount,
    language,
    ...(lessonId ? { lessonId } : {}),
    ...(topic && topic.trim() ? { topic: topic.trim() } : {}),
  };

  const res = await requestJson('/api/knowledge/practice', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return res.data;
}

export async function fetchProgress(sessionId = getKnowledgeSessionId()) {
  const params = new URLSearchParams({ sessionId });
  const res = await requestJson(`/api/knowledge/progress?${params.toString()}`);
  return res.data;
}

export async function saveLessonProgress({ lessonId, sessionId = getKnowledgeSessionId() }) {
  const res = await requestJson('/api/knowledge/progress', {
    method: 'POST',
    body: JSON.stringify({ sessionId, lessonId }),
  });
  return res.data;
}

export async function fetchPreferences(sessionId = getKnowledgeSessionId()) {
  const params = new URLSearchParams({ sessionId });
  const res = await requestJson(`/api/knowledge/preferences?${params.toString()}`);
  return res.data;
}

export async function updatePreferences({
  sessionId = getKnowledgeSessionId(),
  ...preferences
}) {
  const res = await requestJson('/api/knowledge/preferences', {
    method: 'PUT',
    body: JSON.stringify({ sessionId, ...preferences }),
  });
  return res.data;
}
