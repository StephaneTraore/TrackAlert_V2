import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { logger } from '../utils/logger';

declare global {
  var io: Server;
}

export const setupWebSocket = (server: HttpServer) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    logger.info('Client connected');

    socket.on('chatbot-message', (data) => {
      // Simuler une réponse du chatbot après un court délai
      setTimeout(() => {
        socket.emit('chatbot-response', {
          message: `Réponse à : ${data.message}`
        });
      }, 1000);
    });

    socket.on('disconnect', () => {
      logger.info('Client disconnected');
    });
  });

  return io;
};

export const broadcastToUsers = (userIds: string[], data: any) => {
  // Cette fonction sera mise à jour plus tard pour gérer les notifications en temps réel
  logger.info('Broadcasting to users:', userIds, data);
};