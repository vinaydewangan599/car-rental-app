import { Server } from 'socket.io';

let io;

/**
 * Initialize Socket.IO server
 */
export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Store user connections: { userId: socketId }
  const userConnections = new Map();

  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);

    // User joins with their ID
    socket.on('join', (userId) => {
      userConnections.set(userId, socket.id);
      socket.userId = userId;
      console.log(`📌 User ${userId} joined with socket ${socket.id}`);
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        userConnections.delete(socket.userId);
        console.log(`❌ User ${socket.userId} disconnected`);
      }
    });
  });

  console.log('🔌 Socket.IO initialized');
  return io;
};

/**
 * Get Socket.IO instance
 */
export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized. Call initSocket first.');
  }
  return io;
};

/**
 * Emit event to specific user
 */
export const emitToUser = (userId, event, data) => {
  if (!io) return;
  
  // Emit to all connections of this user (if multiple devices)
  io.emit(`${event}:${userId}`, data);
  console.log(`📤 Emitted ${event} to user ${userId}`);
};

/**
 * Emit event to all owners
 */
export const emitToOwners = (event, data) => {
  if (!io) return;
  io.emit(event, data);
  console.log(`📤 Broadcasted ${event} to all owners`);
};

export default { initSocket, getIO, emitToUser, emitToOwners };