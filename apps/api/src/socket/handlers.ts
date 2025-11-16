import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import prisma from '../utils/db';

interface AuthSocket extends Socket {
  userId?: string;
  fullName?: string;
}

interface TypingUsers {
  [conversationId: string]: Set<string>;
}

const typingUsers: TypingUsers = {};
const onlineUsers = new Map<string, string>(); // userId -> socketId

export const setupSocketHandlers = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthSocket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      
      // Get user details
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          fullName: true,
        },
      });

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user.id;
      socket.fullName = user.fullName;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket: AuthSocket) => {
    console.log(`User connected: ${socket.userId} (${socket.fullName})`);

    // Update user's last active time
    await prisma.user.update({
      where: { id: socket.userId },
      data: { lastActiveAt: new Date() },
    });

    // Track online user
    onlineUsers.set(socket.userId!, socket.id);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Emit user online status to their contacts
    socket.broadcast.emit('user_online', {
      userId: socket.userId,
      fullName: socket.fullName,
    });

    // Join conversation room
    socket.on('join_conversation', (otherUserId: string) => {
      const roomId = [socket.userId, otherUserId].sort().join(':');
      socket.join(roomId);
      console.log(`User ${socket.userId} joined conversation room: ${roomId}`);
    });

    // Leave conversation room
    socket.on('leave_conversation', (otherUserId: string) => {
      const roomId = [socket.userId, otherUserId].sort().join(':');
      socket.leave(roomId);
      console.log(`User ${socket.userId} left conversation room: ${roomId}`);
    });

    // Send message (real-time)
    socket.on('send_message', async (data: {
      receiverId: string;
      messageText: string;
      messageType?: string;
      sessionId?: string;
    }) => {
      try {
        // Validate input
        if (!data.receiverId || !data.messageText?.trim()) {
          socket.emit('error', { message: 'Invalid message data' });
          return;
        }

        const message = await prisma.message.create({
          data: {
            senderId: socket.userId!,
            receiverId: data.receiverId,
            messageText: data.messageText.trim(),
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
            receiver: {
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
        
        // Send confirmation back to sender
        socket.emit('message_sent', message);

        // Send to conversation room
        const roomId = [socket.userId, data.receiverId].sort().join(':');
        socket.to(roomId).emit('new_message', message);

        // Create notification for receiver (if they're offline)
        const receiverSocketId = onlineUsers.get(data.receiverId);
        if (!receiverSocketId) {
          await prisma.notification.create({
            data: {
              userId: data.receiverId,
              notificationType: 'new_message',
              title: 'New Message',
              body: `${message.sender.fullName} sent you a message`,
              data: {
                messageId: message.id,
                senderId: message.senderId,
                conversationId: message.senderId,
              },
            },
          });
        }

        console.log(`Message sent from ${socket.userId} to ${data.receiverId}`);
      } catch (error) {
        console.error('Failed to send message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing_start', (data: { receiverId: string }) => {
      const conversationId = [socket.userId, data.receiverId].sort().join(':');
      
      if (!typingUsers[conversationId]) {
        typingUsers[conversationId] = new Set();
      }
      
      typingUsers[conversationId].add(socket.userId!);
      
      // Notify the receiver
      io.to(`user:${data.receiverId}`).emit('user_typing', {
        userId: socket.userId,
        fullName: socket.fullName,
        conversationId,
      });

      console.log(`${socket.userId} started typing to ${data.receiverId}`);
    });

    socket.on('typing_stop', (data: { receiverId: string }) => {
      const conversationId = [socket.userId, data.receiverId].sort().join(':');
      
      if (typingUsers[conversationId]) {
        typingUsers[conversationId].delete(socket.userId!);
        
        if (typingUsers[conversationId].size === 0) {
          delete typingUsers[conversationId];
        }
      }
      
      // Notify the receiver
      io.to(`user:${data.receiverId}`).emit('user_stop_typing', {
        userId: socket.userId,
        conversationId,
      });

      console.log(`${socket.userId} stopped typing to ${data.receiverId}`);
    });

    // Mark message as read
    socket.on('mark_message_read', async (data: { messageId: string }) => {
      try {
        const message = await prisma.message.findUnique({
          where: { id: data.messageId },
        });

        if (!message || message.receiverId !== socket.userId) {
          socket.emit('error', { message: 'Message not found or unauthorized' });
          return;
        }

        const updatedMessage = await prisma.message.update({
          where: { id: data.messageId },
          data: { readAt: new Date() },
        });

        // Notify sender about read receipt
        io.to(`user:${message.senderId}`).emit('message_read', {
          messageId: data.messageId,
          readAt: updatedMessage.readAt,
          readBy: socket.userId,
        });

        console.log(`Message ${data.messageId} marked as read by ${socket.userId}`);
      } catch (error) {
        console.error('Failed to mark message as read:', error);
        socket.emit('error', { message: 'Failed to mark message as read' });
      }
    });

    // Mark conversation as read
    socket.on('mark_conversation_read', async (data: { otherUserId: string }) => {
      try {
        const result = await prisma.message.updateMany({
          where: {
            senderId: data.otherUserId,
            receiverId: socket.userId,
            readAt: null,
          },
          data: {
            readAt: new Date(),
          },
        });

        // Notify the other user
        io.to(`user:${data.otherUserId}`).emit('conversation_read', {
          userId: socket.userId,
          readAt: new Date(),
          messageCount: result.count,
        });

        socket.emit('conversation_marked_read', {
          otherUserId: data.otherUserId,
          messageCount: result.count,
        });

        console.log(`${result.count} messages marked as read in conversation between ${socket.userId} and ${data.otherUserId}`);
      } catch (error) {
        console.error('Failed to mark conversation as read:', error);
        socket.emit('error', { message: 'Failed to mark conversation as read' });
      }
    });

    // Get online status
    socket.on('get_online_status', (userIds: string[]) => {
      const onlineStatus = userIds.map(userId => ({
        userId,
        isOnline: onlineUsers.has(userId),
      }));
      
      socket.emit('online_status', onlineStatus);
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.userId} (${socket.fullName})`);

      // Update user's last active time
      if (socket.userId) {
        await prisma.user.update({
          where: { id: socket.userId },
          data: { lastActiveAt: new Date() },
        });

        // Remove from online users
        onlineUsers.delete(socket.userId);

        // Clean up typing indicators
        Object.keys(typingUsers).forEach(conversationId => {
          if (typingUsers[conversationId].has(socket.userId!)) {
            typingUsers[conversationId].delete(socket.userId!);
            if (typingUsers[conversationId].size === 0) {
              delete typingUsers[conversationId];
            }
          }
        });

        // Emit user offline status
        socket.broadcast.emit('user_offline', {
          userId: socket.userId,
          lastSeen: new Date(),
        });
      }
    });

    // Handle connection errors
    socket.on('error', (error) => {
      console.error(`Socket error for user ${socket.userId}:`, error);
    });
  });

  // Periodic cleanup of typing indicators (every 30 seconds)
  setInterval(() => {
    Object.keys(typingUsers).forEach(conversationId => {
      if (typingUsers[conversationId].size === 0) {
        delete typingUsers[conversationId];
      }
    });
  }, 30000);
};
