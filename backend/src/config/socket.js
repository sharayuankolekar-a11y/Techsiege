const { Server } = require('socket.io');
const { env } = require('./env');

let ioInstance = null;

function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.clientOrigins,
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join:role', (role) => {
      if (role === 'patient' || role === 'staff') {
        socket.join(`role:${role}`);
      }
    });

    socket.on('leave:role', (role) => {
      if (role === 'patient' || role === 'staff') {
        socket.leave(`role:${role}`);
      }
    });
  });

  return ioInstance;
}

function getIO() {
  return ioInstance;
}

function emitEvent(eventName, payload) {
  if (!ioInstance) {
    return;
  }
  ioInstance.emit(eventName, payload);
}

module.exports = {
  initSocket,
  getIO,
  emitEvent,
};
