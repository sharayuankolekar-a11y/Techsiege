const { after, before, describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const TEST_REQUESTS_FILE = path.resolve(__dirname, '../data/test-translation-visibility-suite.json');

process.env.NODE_ENV = 'test';
process.env.DATA_FILE_PATH = TEST_REQUESTS_FILE;
process.env.RATE_LIMIT_MAX = '1000';
process.env.AI_RATE_LIMIT_MAX = '1000';
process.env.SUPABASE_URL = '';
process.env.SUPABASE_SERVICE_ROLE_KEY = '';
process.env.SUPABASE_SECRET_KEY = '';
process.env.AUTHORIZED_PATIENT_EMAIL = 'patient.test@example.com';
process.env.AUTHORIZED_STAFF_EMAIL = 'staff.test@example.com';

const { app } = require('../src/app');
const { env } = require('../src/config/env');
const authService = require('../src/services/authService');
const groqAiService = require('../src/services/groqAiService');
const { initStore } = require('../src/services/requestService');
const { AppError } = require('../src/utils/appError');

const PATIENT_ID = '11111111-1111-4111-8111-111111111111';
const STAFF_ID = '22222222-2222-4222-8222-222222222222';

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

describe('Accessibility Bridge — Explicit Translation Failure & Status Visibility', () => {
  before(async () => {
    if (fs.existsSync(TEST_REQUESTS_FILE)) fs.unlinkSync(TEST_REQUESTS_FILE);
    await initStore();

    mock.method(authService, 'verifyAccessToken', async (token) => {
      if (token === 'patient-token') {
        return {
          id: PATIENT_ID,
          email: 'patient.test@example.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Test Patient' },
        };
      }
      if (token === 'staff-token') {
        return {
          id: STAFF_ID,
          email: 'staff.test@example.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Test Staff' },
        };
      }
      throw new AppError('Invalid token', 401, 'INVALID_AUTH_TOKEN');
    });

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
    if (fs.existsSync(TEST_REQUESTS_FILE)) fs.unlinkSync(TEST_REQUESTS_FILE);
  });

  it('1. Successful Kannada translation returns success status and translated fields', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = 'test-groq-key-secret';
    const stub = mock.method(groqAiService, 'translateText', async ({ text, targetLanguage }) => {
      if (targetLanguage === 'en' && text.includes('ತಲೆ ಸುತ್ತುತ್ತಿದೆ')) {
        return { translatedText: 'I feel dizzy.', sourceLanguage: 'kn', targetLanguage: 'en' };
      }
      if (targetLanguage === 'kn') {
        return { translatedText: 'ದಯವಿಟ್ಟು ಇಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಿ.', sourceLanguage: 'en', targetLanguage: 'kn' };
      }
      return { translatedText: '', sourceLanguage: 'auto', targetLanguage };
    });

    try {
      const created = await api('/api/requests', {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          selectedPictograms: ['need-help'],
          customMessage: 'ತಲೆ ಸುತ್ತುತ್ತಿದೆ',
          language: 'kn',
        }),
      });
      assert.equal(created.status, 201);
      const req = created.body.data.request;
      assert.equal(req.requestTranslationStatus, 'success');
      assert.ok(req.originalMessage.includes('ತಲೆ ಸುತ್ತುತ್ತಿದೆ'));
      assert.ok(req.translatedForStaff.includes('I feel dizzy.'));

      const responded = await api(`/api/requests/${req.id}/respond`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer staff-token' },
        body: JSON.stringify({ staffResponse: 'Please sit down here and wait.' }),
      });
      assert.equal(responded.status, 200);
      assert.equal(responded.body.data.request.staffResponseTranslationStatus, 'success');
      assert.equal(
        responded.body.data.request.translatedStaffResponse,
        'ದಯವಿಟ್ಟು ಇಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಿ.'
      );
      assert.equal(responded.body.data.request.translatedResponseLanguage, 'kn');
    } finally {
      stub.mock.restore();
      env.groqApiKey = prevKey;
    }
  });

  it('2. Failed Kannada translation preserves original message, clears English translation, and exposes unavailable status', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = 'gsk_secret_do_not_leak';
    const stub = mock.method(groqAiService, 'translateText', async () => {
      throw new AppError('Groq error gsk_secret_do_not_leak', 502, 'AI_SERVICE_ERROR');
    });

    try {
      const created = await api('/api/requests', {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          selectedPictograms: ['need-water'],
          customMessage: 'ಬಿಸಿ ನೀರು ಸಿಗುತ್ತದೆಯೇ',
          language: 'kn',
        }),
      });
      assert.equal(created.status, 201);
      const req = created.body.data.request;
      assert.equal(req.requestTranslationStatus, 'unavailable');
      assert.equal(req.translatedForStaff, '');
      assert.ok(req.originalMessage.includes('ಬಿಸಿ ನೀರು ಸಿಗುತ್ತದೆಯೇ'));
      assert.equal(JSON.stringify(req).includes('gsk_secret_do_not_leak'), false);
    } finally {
      stub.mock.restore();
      env.groqApiKey = prevKey;
    }
  });

  it('3. Successful Hindi translation returns success status and translated fields', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = 'test-groq-key-secret';
    const stub = mock.method(groqAiService, 'translateText', async ({ text, targetLanguage }) => {
      if (targetLanguage === 'en' && text.includes('डॉक्टर से मिलना')) {
        return { translatedText: 'I need to meet the doctor.', sourceLanguage: 'hi', targetLanguage: 'en' };
      }
      if (targetLanguage === 'hi') {
        return { translatedText: 'कृपया कमरा संख्या 2 में प्रतीक्षा करें।', sourceLanguage: 'en', targetLanguage: 'hi' };
      }
      return { translatedText: '', sourceLanguage: 'auto', targetLanguage };
    });

    try {
      const created = await api('/api/requests', {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          selectedPictograms: [],
          customMessage: 'मुझे डॉक्टर से मिलना है',
          language: 'hi',
        }),
      });
      assert.equal(created.status, 201);
      const req = created.body.data.request;
      assert.equal(req.requestTranslationStatus, 'success');
      assert.equal(req.originalMessage, 'मुझे डॉक्टर से मिलना है');
      assert.equal(req.translatedForStaff, 'I need to meet the doctor.');

      const responded = await api(`/api/requests/${req.id}/respond`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer staff-token' },
        body: JSON.stringify({ staffResponse: 'Please wait in room number 2.' }),
      });
      assert.equal(responded.status, 200);
      assert.equal(responded.body.data.request.staffResponseTranslationStatus, 'success');
      assert.equal(
        responded.body.data.request.translatedStaffResponse,
        'कृपया कमरा संख्या 2 में प्रतीक्षा करें।'
      );
      assert.equal(responded.body.data.request.translatedResponseLanguage, 'hi');
    } finally {
      stub.mock.restore();
      env.groqApiKey = prevKey;
    }
  });

  it('4. Failed Hindi translation (empty Groq result) never leaks Hindi into translatedForStaff', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = 'test-groq-key-secret';
    const stub = mock.method(groqAiService, 'translateText', async () => ({
      translatedText: '',
      sourceLanguage: 'hi',
      targetLanguage: 'en',
    }));

    try {
      const created = await api('/api/requests', {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          selectedPictograms: ['in-pain'],
          customMessage: 'मेरे पेट में तेज़ दर्द है',
          language: 'hi',
        }),
      });
      assert.equal(created.status, 201);
      const req = created.body.data.request;
      assert.equal(req.requestTranslationStatus, 'unavailable');
      assert.equal(req.translatedForStaff, '');
      assert.ok(req.originalMessage.includes('मेरे पेट में तेज़ दर्द है'));
    } finally {
      stub.mock.restore();
      env.groqApiKey = prevKey;
    }
  });

  it('5. English messages do not require translation and keep not_needed status without unavailable errors', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = '';

    try {
      const created = await api('/api/requests', {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          selectedPictograms: ['need-help'],
          customMessage: 'I need wheelchair assistance at the main gate.',
          language: 'en',
        }),
      });
      assert.equal(created.status, 201);
      const req = created.body.data.request;
      assert.equal(req.language, 'en');
      assert.equal(req.requestTranslationStatus, 'not_needed');
      assert.equal(req.translatedForStaff, '');
      assert.ok(req.originalMessage.includes('wheelchair assistance'));

      const responded = await api(`/api/requests/${req.id}/respond`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer staff-token' },
        body: JSON.stringify({ staffResponse: 'A volunteer with a wheelchair is on the way.' }),
      });
      assert.equal(responded.status, 200);
      assert.equal(responded.body.data.request.staffResponseTranslationStatus, 'not_needed');
      assert.equal(responded.body.data.request.translatedStaffResponse, '');

      const clarified = await api(`/api/requests/${req.id}/clarify`, {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({ clarificationNote: 'I am near the pharmacy side door.' }),
      });
      assert.equal(clarified.status, 200);
      assert.equal(clarified.body.data.request.clarificationTranslationStatus, 'not_needed');
      assert.equal(clarified.body.data.request.clarificationTranslatedForStaff, '');
    } finally {
      env.groqApiKey = prevKey;
    }
  });

  it('6. Staff response and clarification translation failures preserve originals and expose unavailable status', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = 'test-groq-key-secret';

    // First create with working request translation
    const workingStub = mock.method(groqAiService, 'translateText', async () => ({
      translatedText: 'Where is the billing desk?',
      sourceLanguage: 'kn',
      targetLanguage: 'en',
    }));

    let reqId;
    try {
      const created = await api('/api/requests', {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          selectedPictograms: [],
          customMessage: 'ಬಿಲ್ಲಿಂಗ್ ಕೌಂಟರ್ ಎಲ್ಲಿದೆ?',
          language: 'kn',
        }),
      });
      assert.equal(created.status, 201);
      reqId = created.body.data.request.id;
    } finally {
      workingStub.mock.restore();
    }

    // Now simulate Groq failure on staff response & clarification translation
    const failingStub = mock.method(groqAiService, 'translateText', async () => {
      throw new AppError('Upstream timeout', 504, 'AI_TIMEOUT');
    });

    try {
      const responded = await api(`/api/requests/${reqId}/respond`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer staff-token' },
        body: JSON.stringify({
          staffResponse: 'Please take the lift to the first floor billing hall.',
        }),
      });
      assert.equal(responded.status, 200);
      const afterReply = responded.body.data.request;
      assert.equal(
        afterReply.staffResponse,
        'Please take the lift to the first floor billing hall.'
      );
      assert.equal(afterReply.translatedStaffResponse, '');
      assert.equal(afterReply.translatedResponseLanguage, '');
      assert.equal(afterReply.staffResponseTranslationStatus, 'unavailable');

      const clarified = await api(`/api/requests/${reqId}/clarify`, {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          clarificationNote: 'ಲಿಫ್ಟ್ ಹತ್ತಿರ ನನಗೆ ಸಹಾಯ ಬೇಕು.',
        }),
      });
      assert.equal(clarified.status, 200);
      const afterClarify = clarified.body.data.request;
      assert.equal(afterClarify.clarificationNote, 'ಲಿಫ್ಟ್ ಹತ್ತಿರ ನನಗೆ ಸಹಾಯ ಬೇಕು.');
      assert.equal(afterClarify.clarificationTranslatedForStaff, '');
      assert.equal(afterClarify.clarificationTranslationStatus, 'unavailable');
    } finally {
      failingStub.mock.restore();
      env.groqApiKey = prevKey;
    }
  });
});
