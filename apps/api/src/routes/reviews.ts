import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../utils/db';
import { AppError } from '../middleware/error-handler';
import { reviewSchema } from '@skillswap/shared';

const router = Router();

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validation = reviewSchema.safeParse(req.body);
    if (!validation.success) {
      throw new AppError(validation.error.errors[0].message, 400);
    }

    const session = await prisma.session.findUnique({
      where: { id: validation.data.sessionId },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.status !== 'COMPLETED') {
      throw new AppError('Can only review completed sessions', 400);
    }

    const revieweeId = session.teacherId === req.userId
      ? session.learnerId
      : session.teacherId;

    const review = await prisma.review.create({
      data: {
        ...validation.data,
        reviewerId: req.userId!,
        revieweeId,
      },
    });

    // Update trust score for 5-star reviews
    if (validation.data.overallRating === 5) {
      await prisma.user.update({
        where: { id: revieweeId },
        data: { trustScore: { increment: 2 } },
      });
    }

    res.status(201).json({ success: true, data: review, message: 'Review submitted' });
  } catch (error) {
    next(error);
  }
});

router.get('/users/:userId/reviews', async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const reviews = await prisma.review.findMany({
      where: { revieweeId: req.params.userId },
      include: {
        reviewer: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        },
        session: {
          include: {
            userSkill: {
              include: {
                skill: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    res.json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
});

export default router;
