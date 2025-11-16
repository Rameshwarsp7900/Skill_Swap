import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../utils/db';
import { AppError } from '../middleware/error-handler';

const router = Router();

router.get('/conversations', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const conversations = await prisma.message.groupBy({
      by: ['senderId', 'receiverId'],
      where: {
        OR: [
          { senderId: req.userId },
          { receiverId: req.userId },
        ],
      },
      _max: { createdAt: true },
    });

    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
});

router.get('/conversations/:userId/messages', authenticate, async (req: AuthRequest, res, next) => {
  try {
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
      orderBy: { createdAt: 'asc' },
    });

    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const message = await prisma.message.create({
      data: {
        senderId: req.userId!,
        receiverId: req.body.receiverId,
        messageText: req.body.messageText,
        messageType: req.body.messageType || 'TEXT',
        sessionId: req.body.sessionId,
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

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
});

router.put('/:messageId/read', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const message = await prisma.message.update({
      where: { id: req.params.messageId },
      data: { readAt: new Date() },
    });

    res.json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
});

export default router;
