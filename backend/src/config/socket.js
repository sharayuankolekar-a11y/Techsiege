const { Server } = require('socket.io');
const authService = require('../services/authService');
const { env } = require('./env');

let ioInstance = null;

function extractSocketToken(socket) {
  const authToken = socket.handshake?.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.trim();
  }
  const authHeader = socket.handshake?.headers?.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

function getRequestResolver(customResolver) {
  if (typeof customResolver === 'function') {
    return customResolver;
  }
  const { getRequestById } = require('../services/requestService');
  return getRequestById;
}

function getTranslationHelper(customTranslator) {
  if (typeof customTranslator === 'function') {
    return customTranslator;
  }
  const { translateWithCache } = require('../services/requestService');
  return translateWithCache;
}

async function resolveAuthorizedCallRoom(user, payload = {}, customResolver) {
  if (!user || !user.id || !['patient', 'staff'].includes(user.role)) {
    throw new Error('Authentication required to join video consultation.');
  }

  const requestId =
    typeof payload.requestId === 'string' ? payload.requestId.trim() : '';

  if (user.role === 'patient') {
    if (requestId) {
      const resolveRequest = getRequestResolver(customResolver);
      await resolveRequest(requestId, user);
      return `call:${requestId}`;
    }
    return `consultation:${user.id}`;
  }

  if (!requestId) {
    throw new Error('Select a patient request before joining the video call.');
  }

  const resolveRequest = getRequestResolver(customResolver);
  const requestRecord = await resolveRequest(requestId, user);
  if (!requestRecord?.id) {
    throw new Error('Selected request was not found.');
  }
  return `call:${requestRecord.id}`;
}

const ALLOWED_SPEECH_LANGUAGES = new Set(['en', 'kn', 'hi']);
const MAX_LIVE_SPEECH_LENGTH = 500;

function sanitizeLiveLanguage(value) {
  return typeof value === 'string' && ALLOWED_SPEECH_LANGUAGES.has(value) ? value : null;
}

function getRoomParticipants(roomName) {
  if (!ioInstance || !roomName) return [];
  const roomSet = ioInstance.sockets.adapter.rooms.get(roomName);
  if (!roomSet) return [];

  const participants = [];
  for (const socketId of roomSet) {
    const member = ioInstance.sockets.sockets.get(socketId);
    const memberUser = member?.data?.user;
    if (!memberUser) continue;
    participants.push({
      socketId,
      role: memberUser.role,
      fullName:
        memberUser.fullName ||
        (memberUser.role === 'staff' ? 'Hospital Staff' : 'Patient'),
      preferredLanguage: member.data.preferredLanguage || 'en',
      mediaState: member.data.mediaState || {
        inCall: false,
        audioEnabled: false,
        videoEnabled: false,
        cameraError: '',
      },
    });
  }
  return participants;
}

function leaveCurrentCallRoom(socket) {
  const previousRoom = socket.data?.callRoom;
  if (!previousRoom) return;

  socket.leave(previousRoom);
  socket.data.callRoom = null;

  const participants = getRoomParticipants(previousRoom);
  ioInstance.to(previousRoom).emit('call:peer-left', {
    socketId: socket.id,
    role: socket.data?.user?.role || '',
    room: previousRoom,
    participants,
  });
  ioInstance.to(previousRoom).emit('call:participants', {
    room: previousRoom,
    participants,
  });
}

function relayWebRtcSignal(socket, eventName, payload = {}) {
  const roomName = socket.data?.callRoom;
  if (!roomName) {
    return;
  }

  const targetSocketId =
    typeof payload.targetSocketId === 'string' ? payload.targetSocketId.trim() : '';
  const body = {
    fromSocketId: socket.id,
    fromRole: socket.data.user.role,
    fromName:
      socket.data.user.fullName ||
      (socket.data.user.role === 'staff' ? 'Hospital Staff' : 'Patient'),
    room: roomName,
  };

  if (eventName === 'webrtc:ice-candidate') {
    if (!payload.candidate || typeof payload.candidate !== 'object') return;
    body.candidate = payload.candidate;
  } else {
    if (!payload.sdp || typeof payload.sdp !== 'object' || typeof payload.sdp.type !== 'string') {
      return;
    }
    body.sdp = payload.sdp;
  }

  if (targetSocketId) {
    const targetSocket = ioInstance?.sockets?.sockets?.get(targetSocketId);
    if (!targetSocket || targetSocket.data?.callRoom !== roomName) {
      return;
    }
    targetSocket.emit(eventName, body);
    return;
  }

  socket.to(roomName).emit(eventName, body);
}

function initSocket(httpServer, options = {}) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.clientOrigins,
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  // Require verified Supabase token and authorised role before accepting WebSocket connections
  ioInstance.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);
      if (!token) {
        return next(new Error('Authentication required.'));
      }
      const user = await authService.authenticateRequestToken(token);
      socket.data.user = user;
      return next();
    } catch (err) {
      return next(new Error(err.message || 'Unauthorized socket connection.'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const user = socket.data?.user;
    if (!user) {
      socket.disconnect(true);
      return;
    }

    // Bind socket exclusively to server-verified identity & role rooms (never trust client room requests)
    socket.join(`user:${user.id}`);
    if (user.role === 'staff') {
      socket.join('role:staff');
    }

    socket.data.callRoom = null;
    socket.data.lastTranslateAt = 0;
    socket.data.preferredLanguage = 'en';
    socket.data.mediaState = {
      inCall: false,
      audioEnabled: false,
      videoEnabled: false,
      cameraError: '',
    };

    socket.on('call:join', async (payload = {}, ack) => {
      try {
        const roomName = await resolveAuthorizedCallRoom(
          user,
          payload,
          options.getRequestById
        );

        const alreadyInRoom = socket.data.callRoom === roomName;
        if (socket.data.callRoom && !alreadyInRoom) {
          leaveCurrentCallRoom(socket);
        }

        const safeLang = sanitizeLiveLanguage(payload?.language);
        if (safeLang) {
          socket.data.preferredLanguage = safeLang;
        }

        if (payload?.mediaState) {
          socket.data.mediaState = {
            inCall: Boolean(payload.mediaState.inCall),
            audioEnabled: Boolean(payload.mediaState.audioEnabled),
            videoEnabled: Boolean(payload.mediaState.videoEnabled),
            cameraError:
              typeof payload.mediaState.cameraError === 'string'
                ? payload.mediaState.cameraError.slice(0, 200)
                : '',
          };
        }

        socket.join(roomName);
        socket.data.callRoom = roomName;

        const participants = getRoomParticipants(roomName);
        ioInstance.to(roomName).emit('call:participants', {
          room: roomName,
          participants,
        });
        if (!alreadyInRoom) {
          socket.to(roomName).emit('call:peer-joined', {
            socketId: socket.id,
            role: user.role,
            fullName: user.fullName || (user.role === 'staff' ? 'Hospital Staff' : 'Patient'),
            room: roomName,
            participants,
          });
        }

        if (typeof ack === 'function') {
          ack({ ok: true, room: roomName, selfSocketId: socket.id, participants });
        }
      } catch (err) {
        if (typeof ack === 'function') {
          ack({ ok: false, error: err?.message || 'Unable to join video call.' });
        }
      }
    });

    socket.on('call:language', (payload = {}, ack) => {
      const safeLang = sanitizeLiveLanguage(payload?.language);
      if (!safeLang) {
        if (typeof ack === 'function') {
          ack({ ok: false, error: 'Unsupported language code.' });
        }
        return;
      }

      socket.data.preferredLanguage = safeLang;
      const roomName = socket.data?.callRoom;
      if (roomName) {
        ioInstance.to(roomName).emit('call:participants', {
          room: roomName,
          participants: getRoomParticipants(roomName),
        });
      }
      if (typeof ack === 'function') {
        ack({ ok: true, language: safeLang });
      }
    });

    socket.on('call:media-state', (payload = {}) => {
      const roomName = socket.data?.callRoom;
      if (!roomName) return;

      socket.data.mediaState = {
        inCall: Boolean(payload.inCall),
        audioEnabled: Boolean(payload.audioEnabled),
        videoEnabled: Boolean(payload.videoEnabled),
        cameraError:
          typeof payload.cameraError === 'string' ? payload.cameraError.slice(0, 200) : '',
      };

      ioInstance.to(roomName).emit('call:participants', {
        room: roomName,
        participants: getRoomParticipants(roomName),
      });
    });

    socket.on('call:leave', (_, ack) => {
      leaveCurrentCallRoom(socket);
      if (typeof ack === 'function') {
        ack({ ok: true });
      }
    });

    socket.on('webrtc:offer', (payload) => {
      relayWebRtcSignal(socket, 'webrtc:offer', payload);
    });

    socket.on('webrtc:answer', (payload) => {
      relayWebRtcSignal(socket, 'webrtc:answer', payload);
    });

    socket.on('webrtc:ice-candidate', (payload) => {
      relayWebRtcSignal(socket, 'webrtc:ice-candidate', payload);
    });

    socket.on('live:speech-update', (payload = {}) => {
      const roomName = socket.data?.callRoom;
      if (!roomName || !['patient', 'staff'].includes(user.role)) return;

      const sourceLanguage =
        sanitizeLiveLanguage(payload.sourceLanguage || payload.language) ||
        socket.data.preferredLanguage ||
        'en';
      const targetLanguage = sanitizeLiveLanguage(payload.targetLanguage) || 'en';

      const interimText =
        typeof payload.interimText === 'string'
          ? payload.interimText.trim().slice(0, MAX_LIVE_SPEECH_LENGTH)
          : '';
      const finalText =
        typeof payload.finalText === 'string'
          ? payload.finalText.trim().slice(0, MAX_LIVE_SPEECH_LENGTH)
          : '';
      const text =
        typeof payload.text === 'string'
          ? payload.text.trim().slice(0, MAX_LIVE_SPEECH_LENGTH)
          : `${finalText} ${interimText}`.trim().slice(0, MAX_LIVE_SPEECH_LENGTH);

      socket.to(roomName).emit('live:speech-state', {
        room: roomName,
        fromRole: user.role,
        fromUserId: user.id,
        fromSocketId: socket.id,
        speakerName:
          user.fullName || (user.role === 'staff' ? 'Hospital Staff' : 'Patient'),
        language: sourceLanguage,
        sourceLanguage,
        targetLanguage,
        interimText,
        finalText,
        text,
        isFinal: Boolean(payload.isFinal),
        sequence: Number.isFinite(payload.sequence) ? payload.sequence : 0,
        updatedAt: new Date().toISOString(),
      });
    });

    socket.on('live:speech-translate', async (payload = {}, ack) => {
      const roomName = socket.data?.callRoom;
      if (!roomName || !['patient', 'staff'].includes(user.role)) {
        if (typeof ack === 'function') {
          ack({ ok: false, translationStatus: 'unavailable', translatedText: '' });
        }
        return;
      }

      const sourceLanguage = sanitizeLiveLanguage(payload.sourceLanguage);
      const explicitTarget = sanitizeLiveLanguage(payload.targetLanguage);
      if (!sourceLanguage || (payload.targetLanguage && !explicitTarget)) {
        if (typeof ack === 'function') {
          ack({
            ok: false,
            translationStatus: 'unavailable',
            translatedText: '',
            error: 'Unsupported language code.',
          });
        }
        return;
      }

      const peerInRoom = getRoomParticipants(roomName).find((p) => p.role !== user.role);
      const targetLanguage =
        explicitTarget || peerInRoom?.preferredLanguage || 'en';
      const speakerName =
        user.fullName || (user.role === 'staff' ? 'Hospital Staff' : 'Patient');

      const text =
        typeof payload.text === 'string'
          ? payload.text.trim().slice(0, MAX_LIVE_SPEECH_LENGTH)
          : '';
      const sequence = Number.isFinite(payload.sequence) ? payload.sequence : 0;

      if (!text) {
        const emptyResult = {
          ok: true,
          room: roomName,
          fromRole: user.role,
          fromUserId: user.id,
          speakerName,
          sequence,
          sourceText: '',
          sourceLanguage,
          targetLanguage,
          translatedText: '',
          translationStatus: 'not_needed',
          isFinal: Boolean(payload.isFinal),
        };
        socket.to(roomName).emit('live:translation-update', emptyResult);
        if (typeof ack === 'function') ack(emptyResult);
        return;
      }

      if (sourceLanguage === targetLanguage) {
        const sameLangResult = {
          ok: true,
          room: roomName,
          fromRole: user.role,
          fromUserId: user.id,
          speakerName,
          sequence,
          sourceText: text,
          sourceLanguage,
          targetLanguage,
          translatedText: text,
          translationStatus: 'not_needed',
          isFinal: Boolean(payload.isFinal),
        };
        socket.to(roomName).emit('live:translation-update', sameLangResult);
        if (typeof ack === 'function') ack(sameLangResult);
        return;
      }

      const now = Date.now();
      if (!payload.isFinal && now - (socket.data.lastTranslateAt || 0) < 350) {
        if (typeof ack === 'function') {
          ack({ ok: false, skipped: true, reason: 'throttled' });
        }
        return;
      }
      socket.data.lastTranslateAt = now;

      try {
        const translateFn = getTranslationHelper(options.translateWithCache);
        const result = await translateFn({
          text,
          sourceLanguage,
          targetLanguage,
        });
        const responsePayload = {
          ok: result.status === 'success',
          room: roomName,
          fromRole: user.role,
          fromUserId: user.id,
          speakerName,
          sequence,
          sourceText: text,
          sourceLanguage,
          targetLanguage,
          translatedText: result.status === 'success' ? result.text : '',
          translationStatus: result.status === 'success' ? 'success' : 'unavailable',
          isFinal: Boolean(payload.isFinal),
        };
        socket.to(roomName).emit('live:translation-update', responsePayload);
        if (typeof ack === 'function') ack(responsePayload);
      } catch {
        const failPayload = {
          ok: false,
          room: roomName,
          fromRole: user.role,
          fromUserId: user.id,
          speakerName,
          sequence,
          sourceText: text,
          sourceLanguage,
          targetLanguage,
          translatedText: '',
          translationStatus: 'unavailable',
          isFinal: Boolean(payload.isFinal),
        };
        socket.to(roomName).emit('live:translation-update', failPayload);
        if (typeof ack === 'function') ack(failPayload);
      }
    });

    socket.on('disconnect', () => {
      leaveCurrentCallRoom(socket);
    });
  });

  return ioInstance;
}

function getIO() {
  return ioInstance;
}

function emitEvent(eventName, payload, targetPatientId = null) {
  if (!ioInstance) {
    return;
  }

  // Scope request events strictly to authorised staff and the owning patient
  const emitter = ioInstance.to('role:staff');
  if (targetPatientId) {
    emitter.to(`user:${targetPatientId}`).emit(eventName, payload);
  } else {
    emitter.emit(eventName, payload);
  }
}

module.exports = {
  initSocket,
  getIO,
  emitEvent,
};
