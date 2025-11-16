import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import prisma from '../utils/db';

interface AuthSocket extends Socket {
  userId?: string;
}

export const setupSocketHandlers = (io: Server) => {
  // Authentication middleware
  io.use((socket: AuthSocket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthSocket) => {
    console.log(`User connected: ${socket.userId}`);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Join conversation room
    socket.on('join_conversation', (otherUserId: string) => {
      const roomId = [socket.userId, otherUserId].sort().join(':');
      socket.join(roomId);
    });

    // Send message
    socket.on('send_message', async (data: {
      receiverId: string;
      messageText: string;
      messageType?: string;
      sessionId?: string;
    }) => {
      try {
        const message = await prisma.message.create({
          data: {
            senderId: socket.userId!,
            receiverId: data.receiverId,
            messageText: data.messageText,
            messageType: (data.messageType as any) || 'TEXT',
            sessionId: data.sessionId,
          },
          include: {
            sender: {
              select: {
                id: true,
                fullName: true,
                profileImageUrl: true,
              },
            },
          },
        });

        // Send to receiver
        io.to(`user:${data.receiverId}`).emit('new_message', message);
        
        // Send back to sender
        socket.emit('message_sent', message);

        // Create notification
        await prisma.notification.create({
          data: {
            userId: data.receiverId,
            notificationType: 'new_message',
            title: 'New Message',
            body: `${message.sender.fullName} sent you a message`,
            data: { messageId: message.id },
          },
        });
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', (receiverId: string) => {
      io.to(`user:${receiverId}`).emit('user_typing', { userId: socket.userId });
    });

    socket.on('stop_typing', (receiverId: string) => {
      io.to(`user:${receiverId}`).emit('user_stop_typing', { userId: socket.userId });
    });

    // Mark message as read
    socket.on('mark_read', async (messageId: string) => {
      try {
        await prisma.message.update({
          where: { id: messageId },
          data: { readAt: new Date() },
        });
      } catch (error) {
        console.error('Failed to mark message as read:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
    });
  });
};
