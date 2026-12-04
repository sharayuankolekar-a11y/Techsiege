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

function initSocket(httpServer) {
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
