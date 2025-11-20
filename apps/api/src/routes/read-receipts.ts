import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Mark all messages in a conversation as read
router.put('/conversations/:userId/mark-read', authenticateToken, async (req, res) => {
  try {
    const currentUserId = req.user?.id;
    const otherUserId = req.params.userId;

    if (!currentUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Update all unread messages in the conversation atomically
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

    // Emit Socket.io event to notify sender
    const io = req.app.get('io');
    if (io) {
      io.to(otherUserId).emit('messages:read', {
        readerId: currentUserId,
        count: result.count,
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      count: result.count,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
});

// Mark a specific message as read
router.put('/messages/:messageId/read', authenticateToken, async (req, res) => {
  try {
    const currentUserId = req.user?.id;
    const messageId = req.params.messageId;

    if (!currentUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Update the message
    const message = await prisma.message.update({
      where: {
        id: messageId,
        receiverId: currentUserId,
      },
      data: {
        readAt: new Date(),
      },
    });

    // Emit Socket.io event to notify sender
    const io = req.app.get('io');
    if (io) {
      io.to(message.senderId).emit('message:read', {
        messageId: message.id,
        readerId: currentUserId,
        timestamp: message.readAt,
      });
    }

    res.json({
      success: true,
      message,
    });
  } catch (error) {
    console.error('Error marking message as read:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});

// Get unread message count
router.get('/unread-count', authenticateToken, async (req, res) => {
  try {
    const currentUserId = req.user?.id;

    if (!currentUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const count = await prisma.message.count({
      where: {
        receiverId: currentUserId,
        readAt: null,
      },
    });

    res.json({ count });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ error: 'Failed to get unread count' });
  }
});

// Get unread count by conversation
router.get('/unread-count/:userId', authenticateToken, async (req, res) => {
  try {
    const currentUserId = req.user?.id;
    const otherUserId = req.params.userId;

    if (!currentUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const count = await prisma.message.count({
      where: {
        senderId: otherUserId,
        receiverId: currentUserId,
        readAt: null,
      },
    });

    res.json({ count });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ error: 'Failed to get unread count' });
  }
});

export default router;
