import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../utils/db';
import { AppError } from '../middleware/error-handler';
import { messageSchema } from '@skillswap/shared';
import { io } from '../index';

const router = Router();

// Get all conversations for the current user
router.get('/conversations', authenticate, async (req: AuthRequest, res, next) => {
  try {
    // Get all messages involving the current user
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: req.userId },
          { receiverId: req.userId },
        ],
      },
      select: {
        senderId: true,
        receiverId: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Extract unique conversation partners
    const conversationMap = new Map<string, Date>();
    
    messages.forEach(message => {
      const otherUserId = message.senderId === req.userId ? message.receiverId : message.senderId;
      
      if (!conversationMap.has(otherUserId) || conversationMap.get(otherUserId)! < message.createdAt) {
        conversationMap.set(otherUserId, message.createdAt);
      }
    });

    const conversations = Array.from(conversationMap.entries()).map(([userId, lastMessageAt]) => ({
      userId,
      lastMessageAt,
    }));

    // Get user details and last message for each conversation
    const conversationsWithDetails = await Promise.all(
      conversations.map(async (conv) => {
        const user = await prisma.user.findUnique({
          where: { id: conv.userId },
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
            lastActiveAt: true,
          },
        });

        const lastMessage = await prisma.message.findFirst({
          where: {
            OR: [
              { senderId: req.userId, receiverId: conv.userId },
              { senderId: conv.userId, receiverId: req.userId },
            ],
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
          orderBy: { createdAt: 'desc' },
        });

        const unreadCount = await prisma.message.count({
          where: {
            senderId: conv.userId,
            receiverId: req.userId,
            readAt: null,
          },
        });

        return {
          userId: conv.userId,
          user: {
            ...user,
            isOnline: user?.lastActiveAt ? 
              (Date.now() - user.lastActiveAt.getTime()) < 5 * 60 * 1000 : false, // 5 minutes
          },
          lastMessage,
          unreadCount,
        };
      })
    );

    res.json({ success: true, data: conversationsWithDetails });
  } catch (error) {
    next(error);
  }
});

// Get messages for a specific conversation
router.get('/conversations/:userId/messages', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: req.userId, receiverId: req.params.userId },
          { senderId: req.params.userId, receiverId: req.userId },
        ],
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
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        senderId: req.params.userId,
        receiverId: req.userId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    res.json({ 
      success: true, 
      data: messages.reverse(), // Reverse to show oldest first
    });
  } catch (error) {
    next(error);
  }
});

// Send a new message
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validation = messageSchema.safeParse(req.body);
    if (!validation.success) {
      throw new AppError(validation.error.errors[0].message, 400);
    }

    const { receiverId, messageText, messageType = 'TEXT', sessionId } = validation.data;

    // Check if receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      throw new AppError('Receiver not found', 404);
    }

    const message = await prisma.message.create({
      data: {
        senderId: req.userId!,
        receiverId,
        messageText,
        messageType,
        sessionId,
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

    // Emit real-time message via Socket.io
    io.to(`user:${receiverId}`).emit('new_message', message);

    // Create notification for receiver
    await prisma.notification.create({
      data: {
        userId: receiverId,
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

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
});

// Mark message as read
router.put('/:messageId/read', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const message = await prisma.message.findUnique({
      where: { id: req.params.messageId },
    });

    if (!message) {
      throw new AppError('Message not found', 404);
    }

    if (message.receiverId !== req.userId) {
      throw new AppError('Unauthorized', 403);
    }

    const updatedMessage = await prisma.message.update({
      where: { id: req.params.messageId },
      data: { readAt: new Date() },
    });

    // Emit read receipt via Socket.io
    io.to(`user:${message.senderId}`).emit('message_read', {
      messageId: message.id,
      readAt: updatedMessage.readAt,
    });

    res.json({ success: true, data: updatedMessage });
  } catch (error) {
    next(error);
  }
});

// Mark all messages in a conversation as read (FIXED)
router.put('/conversations/:userId/read-all', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const currentUserId = req.userId;
    const otherUserId = req.params.userId;

    // Get all unread messages from this conversation
    const unreadMessages = await prisma.message.findMany({
      where: {
        senderId: otherUserId,
        receiverId: currentUserId,
        readAt: null,
      },
      select: { id: true },
    });

    // Mark all as read
    const result = await prisma.message.updateMany({
      where: {
        senderId: otherUserId,
        receiverId: currentUserId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    // Emit real-time notification to sender
    io.to(`user:${otherUserId}`).emit('conversation_read', {
      readerId: currentUserId,
      messageCount: result.count,
      readAt: new Date(),
      timestamp: new Date().toISOString(),
    });

    // Also emit to current user for UI update
    io.to(`user:${currentUserId}`).emit('messages_marked_read', {
      conversationId: otherUserId,
      count: result.count,
    });

    res.json({ 
      success: true, 
      message: `Marked ${result.count} messages as read`,
      data: {
        count: result.count,
        readAt: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get unread message count
router.get('/unread-count', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const count = await prisma.message.count({
      where: {
        receiverId: req.userId,
        readAt: null,
      },
    });

    res.json({ success: true, data: { count } });
  } catch (error) {
    next(error);
  }
});

// Search messages
router.get('/search', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { q, userId } = req.query;

    if (!q) {
      throw new AppError('Search query is required', 400);
    }

    const messages = await prisma.message.findMany({
      where: {
        AND: [
          {
            OR: [
              { senderId: req.userId },
              { receiverId: req.userId },
            ],
          },
          {
            messageText: {
              contains: q as string,
              mode: 'insensitive',
            },
          },
          ...(userId ? [{
            OR: [
              { senderId: userId as string },
              { receiverId: userId as string },
            ],
          }] : []),
        ],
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
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
});

// Delete message
router.delete('/:messageId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const message = await prisma.message.findUnique({
      where: { id: req.params.messageId },
    });

    if (!message) {
      throw new AppError('Message not found', 404);
    }

    if (message.senderId !== req.userId) {
      throw new AppError('You can only delete your own messages', 403);
    }

    await prisma.message.delete({
      where: { id: req.params.messageId },
    });

    // Emit message deletion via Socket.io
    io.to(`user:${message.receiverId}`).emit('message_deleted', {
      messageId: message.id,
    });

    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
