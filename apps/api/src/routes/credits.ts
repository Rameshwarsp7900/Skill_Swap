import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../utils/db';

const router = Router();

router.get('/balance', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        creditsBalance: true,
        lifetimeEarned: true,
        lifetimeSpent: true,
      },
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

router.get('/transactions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    
    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [
          { fromUserId: req.userId },
          { toUserId: req.userId },
        ],
        ...(type && { transactionType: type as any }),
      },
      include: {
        fromUser: {
          select: {
            id: true,
            fullName: true,
          },
        },
        toUser: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    const total = await prisma.transaction.count({
      where: {
        OR: [
          { fromUserId: req.userId },
          { toUserId: req.userId },
        ],
      },
    });

    res.json({
      success: true,
      data: transactions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
