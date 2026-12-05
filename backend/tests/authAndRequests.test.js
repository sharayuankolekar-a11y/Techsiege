const { after, before, describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const TEST_REQUESTS_FILE = path.resolve(__dirname, '../data/test-auth-requests-suite.json');

process.env.NODE_ENV = 'test';
process.env.DATA_FILE_PATH = TEST_REQUESTS_FILE;
process.env.RATE_LIMIT_MAX = '1000';
process.env.AI_RATE_LIMIT_MAX = '1000';
process.env.SUPABASE_URL = '';
process.env.SUPABASE_SERVICE_ROLE_KEY = '';
process.env.SUPABASE_SECRET_KEY = '';
process.env.AUTHORIZED_PATIENT_EMAIL =
  '  patient.test@example.com , , patient.test@example.com ';
process.env.AUTHORIZED_STAFF_EMAIL =
  ' staff.test@example.com , STAFF2.TEST@EXAMPLE.COM , , staff.test@example.com ';

const { app } = require('../src/app');
const supabaseConfig = require('../src/config/supabase');
const { env, parseAuthorizedEmails } = require('../src/config/env');
const authService = require('../src/services/authService');
const groqAiService = require('../src/services/groqAiService');
const { initStore, resetSession } = require('../src/services/requestService');
const { AppError } = require('../src/utils/appError');

const PATIENT_ID = '11111111-1111-4111-8111-111111111111';
const PATIENT_2_ID = '44444444-4444-4444-8444-444444444444';
const OTHER_PATIENT_ID = '33333333-3333-4333-8333-333333333333';
const STAFF_ID = '22222222-2222-4222-8222-222222222222';
const STAFF_2_ID = '55555555-5555-4555-8555-555555555555';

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

describe('Accessibility Bridge — Supabase Auth, Role Enforcement & Ownership Isolation', () => {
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
      if (token === 'removed-patient-token') {
        return {
          id: PATIENT_2_ID,
          email: 'removed.user@example.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Removed Account' },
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
      if (token === 'staff-2-token') {
        return {
          id: STAFF_2_ID,
          email: 'staff2.test@example.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Second Staff' },
        };
      }
      if (token === 'ambiguous-token') {
        return {
          id: '88888888-8888-4888-8888-888888888888',
          email: 'both.roles@example.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Ambiguous Account' },
        };
      }
      if (token === 'unconfirmed-patient-token') {
        return {
          id: PATIENT_ID,
          email: 'patient.test@example.com',
          email_confirmed_at: null,
          user_metadata: { full_name: 'Unconfirmed Spoof' },
        };
      }
      if (token === 'unauthorized-token') {
        return {
          id: '99999999-9999-4999-8999-999999999999',
          email: 'unauthorised.user@example.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Random Visitor' },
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

  it('1. Parses comma-separated allowlists cleanly, handles multi-email roles, and rejects ambiguous/unknown emails', () => {
    assert.deepEqual(
      parseAuthorizedEmails(
        '  First.User@Example.com , , second.user@example.com, FIRST.USER@EXAMPLE.COM , your_authorized_patient_email_here , ',
        ['your_authorized_patient_email_here']
      ),
      ['first.user@example.com', 'second.user@example.com']
    );

    assert.deepEqual(env.authorizedPatientEmails, ['patient.test@example.com']);
    assert.deepEqual(env.authorizedStaffEmails, [
      'staff.test@example.com',
      'staff2.test@example.com',
    ]);

    assert.equal(authService.getAuthorizedRoleForEmail('patient.test@example.com'), 'patient');
    assert.equal(authService.getAuthorizedRoleForEmail('  PATIENT.TEST@EXAMPLE.COM '), 'patient');
    assert.equal(authService.getAuthorizedRoleForEmail('removed.user@example.com'), null);
    assert.equal(authService.getAuthorizedRoleForEmail('staff.test@example.com'), 'staff');
    assert.equal(authService.getAuthorizedRoleForEmail('staff2.test@example.com'), 'staff');
    assert.equal(authService.getAuthorizedRoleForEmail(' STAFF2.TEST@EXAMPLE.COM  '), 'staff');
    assert.equal(authService.getAuthorizedRoleForEmail('someoneelse@example.com'), null);
    assert.equal(authService.getAuthorizedRoleForEmail(''), null);
  });

  it('2. Rejects unauthenticated and unauthorised Google accounts with exact message', async () => {
    const noAuth = await api('/api/auth/me');
    assert.equal(noAuth.status, 401);

    const unauthReq = await api('/api/requests');
    assert.equal(unauthReq.status, 401);

    const rejected = await api('/api/auth/me', {
      headers: { Authorization: 'Bearer unauthorized-token' },
    });
    assert.equal(rejected.status, 403);
    assert.equal(rejected.body.error.code, 'UNAUTHORIZED_DEMO_ACCOUNT');
    assert.equal(
      rejected.body.error.message,
      'This account is not authorised to access this demo.'
    );

    const rejectedUnconfirmed = await api('/api/auth/me', {
      headers: { Authorization: 'Bearer unconfirmed-patient-token' },
    });
    assert.equal(rejectedUnconfirmed.status, 403);
    assert.equal(
      rejectedUnconfirmed.body.error.message,
      'This account is not authorised to access this demo.'
    );

    const rejectedRequests = await api('/api/requests', {
      headers: { Authorization: 'Bearer unauthorized-token' },
    });
    assert.equal(rejectedRequests.status, 403);
    assert.equal(
      rejectedRequests.body.error.message,
      'This account is not authorised to access this demo.'
    );
  });

  it('3. Verifies Patient and Staff /api/auth/me profiles cleanly', async () => {
    const patientMe = await api('/api/auth/me', {
      headers: { Authorization: 'Bearer patient-token' },
    });
    assert.equal(patientMe.status, 200);
    assert.equal(patientMe.body.data.user.role, 'patient');
    assert.equal(patientMe.body.data.user.email, 'patient.test@example.com');

    const removedUserDenied = await api('/api/auth/me', {
      headers: { Authorization: 'Bearer removed-patient-token' },
    });
    assert.equal(removedUserDenied.status, 403);
    assert.equal(removedUserDenied.body.error.code, 'UNAUTHORIZED_DEMO_ACCOUNT');

    const staffMe = await api('/api/auth/me', {
      headers: { Authorization: 'Bearer staff-token' },
    });
    assert.equal(staffMe.status, 200);
    assert.equal(staffMe.body.data.user.role, 'staff');
    assert.equal(staffMe.body.data.user.email, 'staff.test@example.com');

    const staff2Me = await api('/api/auth/me', {
      headers: { Authorization: 'Bearer staff-2-token' },
    });
    assert.equal(staff2Me.status, 200);
    assert.equal(staff2Me.body.data.user.role, 'staff');
    assert.equal(staff2Me.body.data.user.email, 'staff2.test@example.com');

    // Patient accounts cannot bypass staff-only endpoints
    const patientResetAttempt = await api('/api/requests/reset', {
      method: 'POST',
      headers: { Authorization: 'Bearer patient-token' },
    });
    assert.equal(patientResetAttempt.status, 403);
  });

  it('4. Enforces Patient creation, Staff permissions, feedback, simplification & ownership isolation', async () => {
    await resetSession({ id: STAFF_ID, role: 'staff' });

    // Staff cannot pose as a patient to create a patient request
    const staffCreateAttempt = await api('/api/requests', {
      method: 'POST',
      headers: { Authorization: 'Bearer staff-token' },
      body: JSON.stringify({
        selectedPictograms: ['need-help'],
        customMessage: 'Spoof attempt',
      }),
    });
    assert.equal(staffCreateAttempt.status, 403);

    // Patient creates a communication request (ignores any client-supplied role/patientId)
    const createdRes = await api('/api/requests', {
      method: 'POST',
      headers: { Authorization: 'Bearer patient-token' },
      body: JSON.stringify({
        selectedPictograms: ['need-register'],
        customMessage: 'Need wheelchair at main desk.',
        language: 'en',
        role: 'staff',
        patientId: OTHER_PATIENT_ID,
      }),
    });
    assert.equal(createdRes.status, 201);
    const createdReq = createdRes.body.data.request;
    assert.equal(createdReq.patientId, PATIENT_ID);
    assert.equal(createdReq.status, 'pending');

    // Patient cannot respond to their own request
    const patientRespondAttempt = await api(`/api/requests/${createdReq.id}/respond`, {
      method: 'PATCH',
      headers: { Authorization: 'Bearer patient-token' },
      body: JSON.stringify({ staffResponse: 'Self approved' }),
    });
    assert.equal(patientRespondAttempt.status, 403);

    // Patient cannot reset demo session
    const patientResetAttempt = await api('/api/requests/reset', {
      method: 'POST',
      headers: { Authorization: 'Bearer patient-token' },
    });
    assert.equal(patientResetAttempt.status, 403);

    // Staff retrieves queue and sees patient request
    const staffQueue = await api('/api/requests', {
      headers: { Authorization: 'Bearer staff-token' },
    });
    assert.equal(staffQueue.status, 200);
    assert.ok(staffQueue.body.data.requests.some((r) => r.id === createdReq.id));

    // Staff responds to the request
    const staffResp = await api(`/api/requests/${createdReq.id}/respond`, {
      method: 'PATCH',
      headers: { Authorization: 'Bearer staff-token' },
      body: JSON.stringify({ staffResponse: 'Please proceed to counter 3 for wheelchair assistance.' }),
    });
    assert.equal(staffResp.status, 200);
    assert.equal(staffResp.body.data.request.status, 'responded');
    assert.equal(staffResp.body.data.request.respondedBy, STAFF_ID);

    // Patient confirms understanding
    const confirmed = await api(`/api/requests/${createdReq.id}/confirm`, {
      method: 'POST',
      headers: { Authorization: 'Bearer patient-token' },
    });
    assert.equal(confirmed.status, 200);
    assert.equal(confirmed.body.data.request.patientFeedback, 'understood');

    // Plain-language simplification via existing Groq service
    const aiStub = mock.method(groqAiService, 'simplifyText', async () => ({
      simplifiedText: '1. Go to counter 3.\n2. Staff will bring a wheelchair.',
      language: 'en',
      source: 'backend-ai',
      model: 'mock-groq-model',
    }));
    try {
      const simplified = await api(`/api/requests/${createdReq.id}/simplify`, {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
      });
      assert.equal(simplified.status, 200);
      assert.equal(simplified.body.source, 'backend-ai');
      assert.ok(simplified.body.data.request.simplifiedExplanation.includes('counter 3'));
    } finally {
      aiStub.mock.restore();
    }

    // Patient requests clarification
    const clarified = await api(`/api/requests/${createdReq.id}/clarify`, {
      method: 'POST',
      headers: { Authorization: 'Bearer patient-token' },
      body: JSON.stringify({ clarificationNote: 'Is counter 3 near the pharmacy?' }),
    });
    assert.equal(clarified.status, 200);
    assert.equal(clarified.body.data.request.patientFeedback, 'clarification_requested');
    assert.equal(clarified.body.data.request.status, 'pending');

    // Simulate a different patient identity to verify ownership isolation
    const { authenticateRequestToken } = authService;
    const authStub = mock.method(authService, 'authenticateRequestToken', async () => ({
      id: OTHER_PATIENT_ID,
      email: 'other@example.com',
      fullName: 'Other Patient',
      role: 'patient',
    }));
    try {
      const otherList = await api('/api/requests', {
        headers: { Authorization: 'Bearer any-token' },
      });
      assert.equal(otherList.status, 200);
      assert.equal(otherList.body.data.requests.length, 0);

      const otherRead = await api(`/api/requests/${createdReq.id}`, {
        headers: { Authorization: 'Bearer any-token' },
      });
      assert.equal(otherRead.status, 403);
      assert.equal(otherRead.body.error.code, 'FORBIDDEN_OWNERSHIP');

      const otherDelete = await api(`/api/requests/${createdReq.id}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer any-token' },
      });
      assert.equal(otherDelete.status, 403);
    } finally {
      authStub.mock.restore();
      assert.ok(authenticateRequestToken);
    }

    // Staff cannot delete a patient's request (aligned with RLS policies)
    const staffDelete = await api(`/api/requests/${createdReq.id}`, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer staff-token' },
    });
    assert.equal(staffDelete.status, 403);
  });

  it('5. Distinguishes Postgres permission denied (42501) from genuine missing table errors', async () => {
    const prevConfigured = env.supabaseConfigured;
    env.supabaseConfigured = true;
    const permStub = mock.method(supabaseConfig, 'getSupabaseAdmin', () => ({
      from: () => ({
        upsert: () => ({
          select: () => ({
            single: async () => ({
              data: null,
              error: {
                code: '42501',
                message: 'permission denied for table profiles',
              },
            }),
          }),
        }),
      }),
    }));

    try {
      await assert.rejects(
        () =>
          authService.syncAuthorizedProfile(
            { id: PATIENT_ID, email: 'patient.test@example.com', user_metadata: {} },
            'patient'
          ),
        (err) => {
          assert.equal(err.code, 'DATABASE_PERMISSION_DENIED');
          assert.match(err.message, /permission denied for table profiles/i);
          assert.doesNotMatch(err.message, /table is missing/i);
          return true;
        }
      );
    } finally {
      permStub.mock.restore();
      env.supabaseConfigured = prevConfigured;
    }
  });

  it('6. Staff re-authentication (?requiredRole=staff) permits authorised staff and rejects patients/unauthorised accounts', async () => {
    const staffRes = await api('/api/auth/me?requiredRole=staff', {
      headers: { Authorization: 'Bearer staff-token' },
    });
    assert.equal(staffRes.status, 200);
    assert.equal(staffRes.body.data.user.role, 'staff');

    const patientRejectRes = await api('/api/auth/me?requiredRole=staff', {
      headers: { Authorization: 'Bearer patient-token' },
    });
    assert.equal(patientRejectRes.status, 403);
    assert.equal(patientRejectRes.body.error.code, 'STAFF_ACCESS_DENIED');
    assert.equal(
      patientRejectRes.body.error.message,
      'This Google account is not authorised for Staff access.',
    );

    const unauthorizedRejectRes = await api('/api/auth/me?requiredRole=staff', {
      headers: { Authorization: 'Bearer unauthorized-token' },
    });
    assert.equal(unauthorizedRejectRes.status, 403);
    assert.equal(
      unauthorizedRejectRes.body.error.message,
      'This Google account is not authorised for Staff access.',
    );

    const normalPatientRes = await api('/api/auth/me', {
      headers: { Authorization: 'Bearer patient-token' },
    });
    assert.equal(normalPatientRes.status, 200);
    assert.equal(normalPatientRes.body.data.user.role, 'patient');
  });

  it('7. End-to-end bilingual Patient -> Staff -> Patient workflow, 4 confirmation actions, and verified deletion', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = 'test-groq-key';
    const translateStub = mock.method(
      groqAiService,
      'translateText',
      async ({ text, targetLanguage }) => {
        if (targetLanguage === 'en' && text.includes('ಬಿಸಿ ನೀರು')) {
          return { translatedText: 'I need warm water please.', sourceLanguage: 'kn', targetLanguage: 'en' };
        }
        if (targetLanguage === 'en' && text.includes('ಹೆಚ್ಚು ನೋವು')) {
          return { translatedText: 'I meant more pain in my left arm.', sourceLanguage: 'kn', targetLanguage: 'en' };
        }
        if (targetLanguage === 'kn' && text.includes('counter number 3')) {
          return { translatedText: 'ದಯವಿಟ್ಟು ಕೌಂಟರ್ ಸಂಖ್ಯೆ 3 ಕ್ಕೆ ತೆರಳಿ.', sourceLanguage: 'en', targetLanguage: 'kn' };
        }
        return { translatedText: `[${targetLanguage}] ${text}`, sourceLanguage: 'auto', targetLanguage };
      }
    );
    const simplifyStub = mock.method(
      groqAiService,
      'simplifyText',
      async ({ language }) => ({
        simplifiedText: '1. ಕೌಂಟರ್ 3 ಕ್ಕೆ ಹೋಗಿ.',
        language,
        source: 'backend-ai',
        model: 'mock-groq-model',
      })
    );

    try {
      // 1. Patient sends request in Kannada
      const created = await api('/api/requests', {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({
          selectedPictograms: ['need-water'],
          customMessage: 'ಬಿಸಿ ನೀರು ಬೇಕು',
          language: 'kn',
        }),
      });
      assert.equal(created.status, 201);
      const reqId = created.body.data.request.id;
      assert.ok(created.body.data.request.originalMessage.includes('ನನಗೆ ನೀರು ಬೇಕು.'));
      assert.ok(created.body.data.request.translatedForStaff.includes('I need warm water please.'));

      // 2. Staff fetches queue & sees both original and English translation
      const staffQueue = await api('/api/requests', {
        headers: { Authorization: 'Bearer staff-token' },
      });
      assert.equal(staffQueue.status, 200);
      const staffItem = staffQueue.body.data.requests.find((r) => r.id === reqId);
      assert.ok(staffItem);
      assert.equal(staffItem.language, 'kn');
      assert.ok(staffItem.originalMessage.includes('ಬಿಸಿ ನೀರು ಬೇಕು'));
      assert.ok(staffItem.translatedForStaff.includes('I need warm water please.'));

      // 3. Staff responds -> Patient receives Kannada translation
      const responded = await api(`/api/requests/${reqId}/respond`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer staff-token' },
        body: JSON.stringify({ staffResponse: 'Please go to counter number 3.' }),
      });
      assert.equal(responded.status, 200);
      assert.equal(
        responded.body.data.request.translatedStaffResponse,
        'ದಯವಿಟ್ಟು ಕೌಂಟರ್ ಸಂಖ್ಯೆ 3 ಕ್ಕೆ ತೆರಳಿ.'
      );

      // 4a. Patient action: Repeat.
      const repeated = await api(`/api/requests/${reqId}/repeat`, {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
      });
      assert.equal(repeated.status, 200);
      assert.equal(repeated.body.data.request.repeatRequested, true);

      // 4b. Patient action: Explain more simply.
      const simplified = await api(`/api/requests/${reqId}/simplify`, {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
      });
      assert.equal(simplified.status, 200);
      assert.equal(simplified.body.data.request.simplifiedExplanation, '1. ಕೌಂಟರ್ 3 ಕ್ಕೆ ಹೋಗಿ.');

      // 4c. Patient action: That is not what I meant.
      const clarified = await api(`/api/requests/${reqId}/clarify`, {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
        body: JSON.stringify({ clarificationNote: 'ಹೆಚ್ಚು ನೋವು ಇದೆ' }),
      });
      assert.equal(clarified.status, 200);
      assert.equal(clarified.body.data.request.status, 'pending');
      assert.equal(clarified.body.data.request.patientFeedback, 'clarification_requested');
      assert.equal(
        clarified.body.data.request.clarificationTranslatedForStaff,
        'I meant more pain in my left arm.'
      );

      // 4d. Staff replies again & Patient confirms understanding ("I understand.")
      await api(`/api/requests/${reqId}/respond`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer staff-token' },
        body: JSON.stringify({ staffResponse: 'Please wait here.' }),
      });
      const confirmed = await api(`/api/requests/${reqId}/confirm`, {
        method: 'POST',
        headers: { Authorization: 'Bearer patient-token' },
      });
      assert.equal(confirmed.status, 200);
      assert.equal(confirmed.body.data.request.patientFeedback, 'understood');

      // 5. Verified privacy deletion: staff cannot delete patient request, owning patient can, and record is gone
      const staffDel = await api(`/api/requests/${reqId}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer staff-token' },
      });
      assert.equal(staffDel.status, 403);

      const patientDel = await api(`/api/requests/${reqId}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer patient-token' },
      });
      assert.equal(patientDel.status, 200);
      assert.equal(patientDel.body.data.deletedId, reqId);

      const afterDeleteGet = await api(`/api/requests/${reqId}`, {
        headers: { Authorization: 'Bearer patient-token' },
      });
      assert.equal(afterDeleteGet.status, 404);
      assert.equal(afterDeleteGet.body.error.code, 'REQUEST_NOT_FOUND');
    } finally {
      translateStub.mock.restore();
      simplifyStub.mock.restore();
      env.groqApiKey = prevKey;
    }
  });

  it('8. Rejects ambiguous emails present in both lists and fails closed when allowlist arrays are empty', async () => {
    const prevPatients = env.authorizedPatientEmails;
    const prevStaffs = env.authorizedStaffEmails;

    try {
      // Email present in both lists must be rejected as ambiguous
      env.authorizedPatientEmails = ['patient.test@example.com', 'both.roles@example.com'];
      env.authorizedStaffEmails = ['staff.test@example.com', 'both.roles@example.com'];

      assert.equal(authService.getAuthorizedRoleForEmail('both.roles@example.com'), null);
      const ambiguousDenied = await api('/api/auth/me', {
        headers: { Authorization: 'Bearer ambiguous-token' },
      });
      assert.equal(ambiguousDenied.status, 403);
      assert.equal(ambiguousDenied.body.error.code, 'UNAUTHORIZED_DEMO_ACCOUNT');

      // Empty allowlists fail closed with 503
      env.authorizedPatientEmails = [];
      env.authorizedStaffEmails = [];

      assert.equal(authService.getAuthorizedRoleForEmail('patient.test@example.com'), null);
      assert.equal(authService.getAuthorizedRoleForEmail('staff.test@example.com'), null);

      const deniedAll = await api('/api/auth/me', {
        headers: { Authorization: 'Bearer patient-token' },
      });
      assert.equal(deniedAll.status, 503);
      assert.equal(deniedAll.body.error.code, 'AUTH_ALLOWLIST_NOT_CONFIGURED');

      env.authorizedPatientEmails = ['patient.test@example.com'];
      const staffMissing = await api('/api/auth/me?requiredRole=staff', {
        headers: { Authorization: 'Bearer staff-token' },
      });
      assert.equal(staffMissing.status, 503);
      assert.equal(staffMissing.body.error.code, 'AUTH_ALLOWLIST_NOT_CONFIGURED');
    } finally {
      env.authorizedPatientEmails = prevPatients;
      env.authorizedStaffEmails = prevStaffs;
    }
  });
});
