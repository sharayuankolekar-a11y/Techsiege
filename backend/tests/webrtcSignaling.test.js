const { after, before, describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { io: ioClient } = require('../../frontend/node_modules/socket.io-client');

const TEST_REQUESTS_FILE = path.resolve(__dirname, '../data/test-webrtc-signaling-suite.json');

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
const { initSocket } = require('../src/config/socket');
const authService = require('../src/services/authService');
const groqAiService = require('../src/services/groqAiService');
const { createRequest, initStore } = require('../src/services/requestService');
const { AppError } = require('../src/utils/appError');

const PATIENT_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_PATIENT_ID = '33333333-3333-4333-8333-333333333333';
const STAFF_ID = '22222222-2222-4222-8222-222222222222';

let server;
let baseUrl;
let ioServer;
let ownedRequestId;

function connectClient(token) {
  return new Promise((resolve, reject) => {
    const client = ioClient(baseUrl, {
      auth: token ? { token } : undefined,
      transports: ['websocket'],
      reconnection: false,
    });
    client.once('connect', () => resolve(client));
    client.once('connect_error', (err) => {
      client.close();
      reject(err);
    });
  });
}

function emitWithAck(socket, eventName, payload) {
  return new Promise((resolve) => {
    socket.emit(eventName, payload, (ack) => resolve(ack));
  });
}

describe('Accessibility Bridge — Authenticated Socket.IO WebRTC Signaling', () => {
  before(async () => {
    if (fs.existsSync(TEST_REQUESTS_FILE)) fs.unlinkSync(TEST_REQUESTS_FILE);
    await initStore();

    mock.method(authService, 'authenticateRequestToken', async (token) => {
      if (token === 'patient-token') {
        return {
          id: PATIENT_ID,
          email: 'patient.test@example.com',
          fullName: 'Test Patient',
          role: 'patient',
        };
      }
      if (token === 'other-patient-token') {
        return {
          id: OTHER_PATIENT_ID,
          email: 'other.patient@example.com',
          fullName: 'Other Patient',
          role: 'patient',
        };
      }
      if (token === 'staff-token') {
        return {
          id: STAFF_ID,
          email: 'staff.test@example.com',
          fullName: 'Test Staff',
          role: 'staff',
        };
      }
      throw new AppError('Invalid token', 401, 'INVALID_AUTH_TOKEN');
    });

    const created = await createRequest(
      { selectedPictograms: [], customMessage: 'Need doctor consultation', language: 'en' },
      { id: PATIENT_ID, role: 'patient', email: 'patient.test@example.com' }
    );
    ownedRequestId = created.id;

    await new Promise((resolve) => {
      server = http.createServer(app);
      ioServer = initSocket(server);
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    mock.restoreAll();
    if (ioServer) {
      await new Promise((resolve) => ioServer.close(resolve));
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (fs.existsSync(TEST_REQUESTS_FILE)) fs.unlinkSync(TEST_REQUESTS_FILE);
  });

  it('1. Rejects unauthenticated Socket.IO connections', async () => {
    await assert.rejects(() => connectClient(''), /Authentication required/i);
    await assert.rejects(() => connectClient('bad-token'), /Invalid token/i);
  });

  it('2. Prevents another patient from joining or signaling into another patient consultation room', async () => {
    const otherClient = await connectClient('other-patient-token');
    try {
      const ack = await emitWithAck(otherClient, 'call:join', {
        requestId: ownedRequestId,
      });
      assert.equal(ack.ok, false);
      assert.match(ack.error, /Access denied/i);
    } finally {
      otherClient.disconnect();
    }
  });

  it('3. Requires staff to select a valid request before joining a video consultation', async () => {
    const staffClient = await connectClient('staff-token');
    try {
      const ack = await emitWithAck(staffClient, 'call:join', {});
      assert.equal(ack.ok, false);
      assert.match(ack.error, /Select a patient request/i);
    } finally {
      staffClient.disconnect();
    }
  });

  it('4. Relays offer, answer, ICE candidates, media state, and leave cleanly between Patient and Staff', async () => {
    const patientClient = await connectClient('patient-token');
    const staffClient = await connectClient('staff-token');

    try {
      const patientJoin = await emitWithAck(patientClient, 'call:join', {
        requestId: ownedRequestId,
        mediaState: { inCall: true, audioEnabled: true, videoEnabled: true, cameraError: '' },
      });
      assert.equal(patientJoin.ok, true);
      assert.equal(patientJoin.room, `call:${ownedRequestId}`);

      const staffJoin = await emitWithAck(staffClient, 'call:join', {
        requestId: ownedRequestId,
        mediaState: { inCall: true, audioEnabled: true, videoEnabled: true, cameraError: '' },
      });
      assert.equal(staffJoin.ok, true);
      assert.equal(staffJoin.room, patientJoin.room);
      assert.equal(staffJoin.participants.length, 2);

      // Patient -> Staff offer
      const offerReceived = new Promise((resolve) => {
        staffClient.once('webrtc:offer', resolve);
      });
      patientClient.emit('webrtc:offer', {
        targetSocketId: staffJoin.selfSocketId,
        sdp: { type: 'offer', sdp: 'v=0 mock-offer-sdp' },
      });
      const relayedOffer = await offerReceived;
      assert.equal(relayedOffer.fromRole, 'patient');
      assert.equal(relayedOffer.sdp.type, 'offer');

      // Staff -> Patient answer
      const answerReceived = new Promise((resolve) => {
        patientClient.once('webrtc:answer', resolve);
      });
      staffClient.emit('webrtc:answer', {
        targetSocketId: patientJoin.selfSocketId,
        sdp: { type: 'answer', sdp: 'v=0 mock-answer-sdp' },
      });
      const relayedAnswer = await answerReceived;
      assert.equal(relayedAnswer.fromRole, 'staff');
      assert.equal(relayedAnswer.sdp.type, 'answer');

      // ICE candidate exchange
      const iceReceived = new Promise((resolve) => {
        staffClient.once('webrtc:ice-candidate', resolve);
      });
      patientClient.emit('webrtc:ice-candidate', {
        targetSocketId: staffJoin.selfSocketId,
        candidate: { candidate: 'candidate:1 1 UDP 1234 127.0.0.1 50000 typ host' },
      });
      const relayedIce = await iceReceived;
      assert.equal(relayedIce.fromRole, 'patient');
      assert.ok(relayedIce.candidate.candidate.includes('127.0.0.1'));

      // Camera off state propagation + leave call
      const mediaUpdated = new Promise((resolve) => {
        patientClient.once('call:participants', resolve);
      });
      staffClient.emit('call:media-state', {
        audioEnabled: true,
        videoEnabled: false,
        cameraError: '',
      });
      const updatedRoom = await mediaUpdated;
      const updatedStaff = updatedRoom.participants.find((p) => p.role === 'staff');
      assert.equal(updatedStaff.mediaState.videoEnabled, false);

      const peerLeft = new Promise((resolve) => {
        patientClient.once('call:peer-left', resolve);
      });
      await emitWithAck(staffClient, 'call:leave', {});
      const leftPayload = await peerLeft;
      assert.equal(leftPayload.role, 'staff');
      assert.equal(leftPayload.participants.length, 1);
    } finally {
      patientClient.disconnect();
      staffClient.disconnect();
    }
  });

  it('5. Relays interim/final live patient speech and debounced English translations to Staff', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = 'test-groq-key';
    const translateStub = mock.method(
      groqAiService,
      'translateText',
      async ({ text }) => {
        if (text.includes('ನನಗೆ')) {
          return { translatedText: 'I need help now.', sourceLanguage: 'kn', targetLanguage: 'en' };
        }
        throw new Error('Translation upstream down');
      }
    );

    const patientClient = await connectClient('patient-token');
    const staffClient = await connectClient('staff-token');

    try {
      await emitWithAck(patientClient, 'call:join', { requestId: ownedRequestId });
      await emitWithAck(staffClient, 'call:join', { requestId: ownedRequestId });

      const speechReceived = new Promise((resolve) => {
        staffClient.once('live:speech-state', resolve);
      });
      patientClient.emit('live:speech-update', {
        interimText: 'ನನಗೆ ಸಹಾಯ',
        finalText: '',
        text: 'ನನಗೆ ಸಹಾಯ',
        language: 'kn',
        isFinal: false,
        sequence: 1,
      });
      const speechPayload = await speechReceived;
      assert.equal(speechPayload.fromRole, 'patient');
      assert.equal(speechPayload.isFinal, false);
      assert.equal(speechPayload.interimText, 'ನನಗೆ ಸಹಾಯ');

      const translationReceived = new Promise((resolve) => {
        staffClient.once('live:translation-update', resolve);
      });
      const ack = await emitWithAck(patientClient, 'live:speech-translate', {
        text: 'ನನಗೆ ಸಹಾಯ ಬೇಕು',
        sourceLanguage: 'kn',
        targetLanguage: 'en',
        isFinal: true,
        sequence: 2,
      });
      const relayedTranslation = await translationReceived;
      assert.equal(ack.translationStatus, 'success');
      assert.equal(relayedTranslation.translatedText, 'I need help now.');

      const failedAck = await emitWithAck(patientClient, 'live:speech-translate', {
        text: 'मुझे पानी चाहिए कुछ अज्ञात',
        sourceLanguage: 'hi',
        targetLanguage: 'en',
        isFinal: true,
        sequence: 3,
      });
      assert.equal(failedAck.translationStatus, 'unavailable');
      assert.equal(failedAck.translatedText, '');
    } finally {
      translateStub.mock.restore();
      env.groqApiKey = prevKey;
      patientClient.disconnect();
      staffClient.disconnect();
    }
  });

  it('6. Supports bidirectional speech & all 6 language pairs with separate speaker pipelines and strict room/language guards', async () => {
    const prevKey = env.groqApiKey;
    env.groqApiKey = 'test-groq-key';
    const translateStub = mock.method(
      groqAiService,
      'translateText',
      async ({ text, sourceLanguage, targetLanguage }) => ({
        translatedText: `[${sourceLanguage}->${targetLanguage}] ${text}`,
        sourceLanguage,
        targetLanguage,
      })
    );

    const patientClient = await connectClient('patient-token');
    const staffClient = await connectClient('staff-token');
    const intruderClient = await connectClient('other-patient-token');

    try {
      await emitWithAck(patientClient, 'call:join', {
        requestId: ownedRequestId,
        language: 'kn',
      });
      await emitWithAck(staffClient, 'call:join', {
        requestId: ownedRequestId,
        language: 'en',
      });

      // Intruder cannot emit or receive events because call:join rejects ownership
      const intruderJoin = await emitWithAck(intruderClient, 'call:join', {
        requestId: ownedRequestId,
      });
      assert.equal(intruderJoin.ok, false);

      // Invalid language code rejected cleanly
      const invalidLangAck = await emitWithAck(staffClient, 'live:speech-translate', {
        text: 'Bonjour',
        sourceLanguage: 'fr',
        targetLanguage: 'kn',
        isFinal: true,
        sequence: 1,
      });
      assert.equal(invalidLangAck.ok, false);
      assert.equal(invalidLangAck.translationStatus, 'unavailable');

      // Test Staff -> Patient across English->Kannada, English->Hindi, and Patient <-> Staff Kannada<->Hindi
      const pairs = [
        { actor: staffClient, fromRole: 'staff', text: 'Please sit in room four.', src: 'en', tgt: 'kn', receiver: patientClient },
        { actor: staffClient, fromRole: 'staff', text: 'Take your prescription slip.', src: 'en', tgt: 'hi', receiver: patientClient },
        { actor: patientClient, fromRole: 'patient', text: 'ನನಗೆ ಔಷಧಿ ಬೇಕು', src: 'kn', tgt: 'en', receiver: staffClient },
        { actor: patientClient, fromRole: 'patient', text: 'मुझे डॉक्टर चाहिए', src: 'hi', tgt: 'en', receiver: staffClient },
        { actor: patientClient, fromRole: 'patient', text: 'ದಯವಿಟ್ಟು ಸಹಾಯ ಮಾಡಿ', src: 'kn', tgt: 'hi', receiver: staffClient },
        { actor: staffClient, fromRole: 'staff', text: 'कृपया यहाँ बैठिए', src: 'hi', tgt: 'kn', receiver: patientClient },
      ];

      let seq = 10;
      for (const pair of pairs) {
        seq += 1;
        const speechPromise = new Promise((resolve) => {
          pair.receiver.once('live:speech-state', resolve);
        });
        pair.actor.emit('live:speech-update', {
          interimText: '',
          finalText: pair.text,
          text: pair.text,
          sourceLanguage: pair.src,
          targetLanguage: pair.tgt,
          isFinal: true,
          sequence: seq,
        });
        const speechEvt = await speechPromise;
        assert.equal(speechEvt.fromRole, pair.fromRole);
        assert.equal(speechEvt.sourceLanguage, pair.src);
        assert.equal(speechEvt.finalText, pair.text);

        const translationPromise = new Promise((resolve) => {
          pair.receiver.once('live:translation-update', resolve);
        });
        const ack = await emitWithAck(pair.actor, 'live:speech-translate', {
          text: pair.text,
          sourceLanguage: pair.src,
          targetLanguage: pair.tgt,
          isFinal: true,
          sequence: seq,
        });
        const trEvt = await translationPromise;
        assert.equal(ack.ok, true);
        assert.equal(trEvt.fromRole, pair.fromRole);
        assert.equal(trEvt.sourceLanguage, pair.src);
        assert.equal(trEvt.targetLanguage, pair.tgt);
        assert.equal(trEvt.translatedText, `[${pair.src}->${pair.tgt}] ${pair.text}`);
      }
    } finally {
      translateStub.mock.restore();
      env.groqApiKey = prevKey;
      patientClient.disconnect();
      staffClient.disconnect();
      intruderClient.disconnect();
    }
  });
});
