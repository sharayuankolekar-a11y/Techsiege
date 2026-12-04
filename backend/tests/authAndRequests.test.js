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

const { app } = require('../src/app');
const supabaseConfig = require('../src/config/supabase');
const { env } = require('../src/config/env');
const authService = require('../src/services/authService');
const groqAiService = require('../src/services/groqAiService');
const { initStore, resetSession } = require('../src/services/requestService');
const { AppError } = require('../src/utils/appError');

const PATIENT_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_PATIENT_ID = '33333333-3333-4333-8333-333333333333';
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

describe('Accessibility Bridge — Supabase Auth, Role Enforcement & Ownership Isolation', () => {
  before(async () => {
    if (fs.existsSync(TEST_REQUESTS_FILE)) fs.unlinkSync(TEST_REQUESTS_FILE);
    await initStore();

    mock.method(authService, 'verifyAccessToken', async (token) => {
      if (token === 'patient-token') {
        return {
          id: PATIENT_ID,
          email: 'sharayuankolekar765@gmail.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Sharayu Patient' },
        };
      }
      if (token === 'staff-token') {
        return {
          id: STAFF_ID,
          email: 'shravyanaik1832@gmail.com',
          email_confirmed_at: '2026-01-01T00:00:00Z',
          user_metadata: { full_name: 'Shravya Staff' },
        };
      }
      if (token === 'unconfirmed-patient-token') {
        return {
          id: PATIENT_ID,
          email: 'sharayuankolekar765@gmail.com',
          email_confirmed_at: null,
          user_metadata: { full_name: 'Unconfirmed Spoof' },
        };
      }
      if (token === 'unauthorized-token') {
        return {
          id: '99999999-9999-4999-8999-999999999999',
          email: 'unauthorised.user@gmail.com',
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

  it('1. Assigns trusted roles strictly by server allowlist and rejects all others', () => {
    assert.equal(authService.getAuthorizedRoleForEmail('sharayuankolekar765@gmail.com'), 'patient');
    assert.equal(authService.getAuthorizedRoleForEmail('SHARAYUANKOLEKAR765@GMAIL.COM'), 'patient');
    assert.equal(authService.getAuthorizedRoleForEmail('shravyanaik1832@gmail.com'), 'staff');
    assert.equal(authService.getAuthorizedRoleForEmail('someoneelse@gmail.com'), null);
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
    assert.equal(patientMe.body.data.user.email, 'sharayuankolekar765@gmail.com');

    const staffMe = await api('/api/auth/me', {
      headers: { Authorization: 'Bearer staff-token' },
    });
    assert.equal(staffMe.status, 200);
    assert.equal(staffMe.body.data.user.role, 'staff');
    assert.equal(staffMe.body.data.user.email, 'shravyanaik1832@gmail.com');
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
            { id: PATIENT_ID, email: 'sharayuankolekar765@gmail.com', user_metadata: {} },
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
});
