import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../utils/db';
import { AppError } from '../middleware/error-handler';
import { profileUpdateSchema } from '@skillswap/shared';

const router = Router();

// Get all users (for conversations and discovery)
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { page = 1, limit = 50, search } = req.query;
    
    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: req.userId } }, // Exclude current user
          { isActive: true }, // Only active users
          search ? {
            OR: [
              { fullName: { contains: search as string, mode: 'insensitive' } },
              { bio: { contains: search as string, mode: 'insensitive' } },
            ],
          } : {},
        ],
      },
      select: {
        id: true,
        fullName: true,
        profileImageUrl: true,
        bio: true,
        locationCity: true,
        locationCountry: true,
        verificationStatus: true,
        trustScore: true,
        lastActiveAt: true,
        userSkills: {
          where: { skillType: 'OFFERING' },
          take: 3,
          include: {
            skill: {
              select: {
                name: true,
                category: true,
              },
            },
          },
        },
      },
      orderBy: { lastActiveAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

// Get current user
router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        phone: true,
        fullName: true,
        profileImageUrl: true,
        videoIntroUrl: true,
        bio: true,
        locationCity: true,
        locationCountry: true,
        lat: true,
        lng: true,
        verificationStatus: true,
        trustScore: true,
        creditsBalance: true,
        lifetimeEarned: true,
        lifetimeSpent: true,
        responseTime: true,
        isActive: true,
        lastActiveAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// Update current user
router.put('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validation = profileUpdateSchema.safeParse(req.body);
    if (!validation.success) {
      throw new AppError(validation.error.errors[0].message, 400);
    }

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: validation.data,
      select: {
        id: true,
        email: true,
        fullName: true,
        bio: true,
        locationCity: true,
        locationCountry: true,
        lat: true,
        lng: true,
        updatedAt: true,
      },
    });

    res.json({ success: true, data: user, message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
});

// Get user by ID
router.get('/:userId', async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.userId },
      select: {
        id: true,
        fullName: true,
        profileImageUrl: true,
        videoIntroUrl: true,
        bio: true,
        locationCity: true,
        locationCountry: true,
        verificationStatus: true,
        trustScore: true,
        responseTime: true,
        createdAt: true,
        userSkills: {
          include: {
            skill: true,
          },
        },
        reviewsReceived: {
          select: {
            overallRating: true,
          },
        },
        sessionsAsTeacher: {
          where: { status: 'COMPLETED' },
          select: { id: true },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Calculate average rating
    const avgRating = user.reviewsReceived.length > 0
      ? user.reviewsReceived.reduce((sum, r) => sum + r.overallRating, 0) / user.reviewsReceived.length
      : 0;

    const userData = {
      ...user,
      averageRating: avgRating,
      totalSessions: user.sessionsAsTeacher.length,
      reviewCount: user.reviewsReceived.length,
    };

    res.json({ success: true, data: userData });
  } catch (error) {
    next(error);
  }
});

// Get user stats
router.get('/:userId/stats', async (req, res, next) => {
  try {
    const [completedSessions, reviews, badges] = await Promise.all([
      prisma.session.count({
        where: {
          OR: [
            { teacherId: req.params.userId },
            { learnerId: req.params.userId },
          ],
          status: 'COMPLETED',
        },
      }),
      prisma.review.findMany({
        where: { revieweeId: req.params.userId },
        select: { overallRating: true },
      }),
      prisma.userBadge.count({
        where: { userId: req.params.userId },
      }),
    ]);

    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length
      : 0;

    res.json({
      success: true,
      data: {
        completedSessions,
        averageRating: avgRating,
        reviewCount: reviews.length,
        badgesEarned: badges,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
