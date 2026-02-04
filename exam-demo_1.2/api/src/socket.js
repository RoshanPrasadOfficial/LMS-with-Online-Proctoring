const { Server } = require('socket.io');
const logger = require('./utils/logger');

let io;

const initSocket = (server) => {
  io = new Server(server, { cors: { origin: '*' } });

  io.on('connection', (socket) => {
    logger.info('Socket connected: %s', socket.id);
    socket.on('join_exam', ({ exam_id, user_id }) => {
      const room = `exam_${exam_id}`;
      socket.join(room);
      io.to(room).emit('candidate_joined', { user_id, exam_id });
    });

    socket.on('violation', (payload) => {
      const room = `exam_${payload.exam_id}`;
      io.to(room).emit('violation_detected', payload);
    });

    socket.on('disconnect', () => {
      logger.info('Socket disconnected: %s', socket.id);
    });
  });

  return io;
};

module.exports = { initSocket, getIo: () => io };
