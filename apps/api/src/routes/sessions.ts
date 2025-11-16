import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../utils/db';
import { AppError } from '../middleware/error-handler';
import { sessionRequestSchema } from '@skillswap/shared';

const router = Router();

// Create session request
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validation = sessionRequestSchema.safeParse(req.body);
    if (!validation.success) {
      throw new AppError(validation.error.errors[0].message, 400);
    }

    const { teacherId, userSkillId, durationHours, ...sessionData } = validation.data;

    // Get user skill to calculate credits
    const userSkill = await prisma.userSkill.findUnique({
      where: { id: userSkillId },
    });

    if (!userSkill) {
      throw new AppError('Skill not found', 404);
    }

    const creditsAmount = userSkill.hourlyCredits * durationHours;

    // Check learner has enough credits
    const learner = await prisma.user.findUnique({
      where: { id: req.userId },
    });

    if (!learner || learner.creditsBalance < creditsAmount) {
      throw new AppError('Insufficient credits', 400);
    }

    // Create session
    const session = await prisma.session.create({
      data: {
        teacherId,
        learnerId: req.userId!,
        userSkillId,
        durationHours,
        creditsAmount,
        ...sessionData,
        scheduledAt: new Date(sessionData.scheduledAt),
      },
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        },
        learner: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        },
        userSkill: {
          include: {
            skill: true,
          },
        },
      },
    });

    // Create notification for teacher
    await prisma.notification.create({
      data: {
        userId: teacherId,
        notificationType: 'session_request',
        title: 'New Session Request',
        body: `${learner.fullName} wants to learn from you`,
        data: { sessionId: session.id },
      },
    });

    res.status(201).json({
      success: true,
      data: session,
      message: 'Session request sent successfully',
    });
  } catch (error) {
    next(error);
  }
});

// Get session by ID
router.get('/:sessionId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findUnique({
      where: { id: req.params.sessionId },
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
            trustScore: true,
          },
        },
        learner: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
            trustScore: true,
          },
        },
        userSkill: {
          include: {
            skill: true,
          },
        },
        review: true,
      },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    // Check authorization
    if (session.teacherId !== req.userId && session.learnerId !== req.userId) {
      throw new AppError('Unauthorized', 403);
    }

    res.json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
});

// Accept session
router.put('/:sessionId/accept', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findUnique({
      where: { id: req.params.sessionId },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.teacherId !== req.userId) {
      throw new AppError('Only the teacher can accept this session', 403);
    }

    if (session.status !== 'REQUESTED') {
      throw new AppError('Session cannot be accepted', 400);
    }

    const updated = await prisma.session.update({
      where: { id: req.params.sessionId },
      data: { status: 'ACCEPTED' },
    });

    // Notify learner
    await prisma.notification.create({
      data: {
        userId: session.learnerId,
        notificationType: 'session_accepted',
        title: 'Session Accepted',
        body: 'Your session request has been accepted',
        data: { sessionId: session.id },
      },
    });

    res.json({ success: true, data: updated, message: 'Session accepted' });
  } catch (error) {
    next(error);
  }
});

// Decline session
router.put('/:sessionId/decline', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findUnique({
      where: { id: req.params.sessionId },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.teacherId !== req.userId) {
      throw new AppError('Only the teacher can decline this session', 403);
    }

    const updated = await prisma.session.update({
      where: { id: req.params.sessionId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationReason: req.body.reason,
      },
    });

    res.json({ success: true, data: updated, message: 'Session declined' });
  } catch (error) {
    next(error);
  }
});

// Cancel session
router.put('/:sessionId/cancel', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findUnique({
      where: { id: req.params.sessionId },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.teacherId !== req.userId && session.learnerId !== req.userId) {
      throw new AppError('Unauthorized', 403);
    }

    const hoursUntilSession = (session.scheduledAt.getTime() - Date.now()) / (1000 * 60 * 60);
    
    // Apply cancellation penalty if < 24 hours
    if (hoursUntilSession < 24 && hoursUntilSession > 0) {
      await prisma.user.update({
        where: { id: req.userId },
        data: {
          creditsBalance: { decrement: 1 },
          trustScore: { decrement: 5 },
        },
      });
    }

    const updated = await prisma.session.update({
      where: { id: req.params.sessionId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationReason: req.body.reason,
      },
    });

    res.json({ success: true, data: updated, message: 'Session cancelled' });
  } catch (error) {
    next(error);
  }
});

// Check-in
router.post('/:sessionId/checkin', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findUnique({
      where: { id: req.params.sessionId },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    const isTeacher = session.teacherId === req.userId;
    const isLearner = session.learnerId === req.userId;

    if (!isTeacher && !isLearner) {
      throw new AppError('Unauthorized', 403);
    }

    const updateData = isTeacher
      ? { teacherCheckedInAt: new Date() }
      : { learnerCheckedInAt: new Date() };

    const updated = await prisma.session.update({
      where: { id: req.params.sessionId },
      data: updateData,
    });

    // If both checked in, update status
    if (updated.teacherCheckedInAt && updated.learnerCheckedInAt) {
      await prisma.session.update({
        where: { id: req.params.sessionId },
        data: { status: 'IN_PROGRESS' },
      });
    }

    res.json({ success: true, data: updated, message: 'Checked in successfully' });
  } catch (error) {
    next(error);
  }
});

// Complete session
router.post('/:sessionId/complete', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const session = await prisma.session.findUnique({
      where: { id: req.params.sessionId },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    const isTeacher = session.teacherId === req.userId;
    const isLearner = session.learnerId === req.userId;

    if (!isTeacher && !isLearner) {
      throw new AppError('Unauthorized', 403);
    }

    const updateData = isTeacher
      ? { teacherCheckedOutAt: new Date() }
      : { learnerCheckedOutAt: new Date() };

    const updated = await prisma.session.update({
      where: { id: req.params.sessionId },
      data: updateData,
    });

    // If both checked out, complete session and transfer credits
    if (updated.teacherCheckedOutAt && updated.learnerCheckedOutAt) {
      await prisma.$transaction([
        // Update session status
        prisma.session.update({
          where: { id: req.params.sessionId },
          data: {
            status: 'COMPLETED',
            completedAt: new Date(),
          },
        }),
        // Transfer credits from learner to teacher
        prisma.user.update({
          where: { id: session.learnerId },
          data: {
            creditsBalance: { decrement: session.creditsAmount },
            lifetimeSpent: { increment: session.creditsAmount },
          },
        }),
        prisma.user.update({
          where: { id: session.teacherId },
          data: {
            creditsBalance: { increment: session.creditsAmount },
            lifetimeEarned: { increment: session.creditsAmount },
            trustScore: { increment: 1 },
          },
        }),
        // Create transaction record
        prisma.transaction.create({
          data: {
            sessionId: session.id,
            fromUserId: session.learnerId,
            toUserId: session.teacherId,
            creditsAmount: session.creditsAmount,
            transactionType: 'SESSION_COMPLETE',
            description: 'Session completed',
          },
        }),
      ]);

      // Notify both users
      await Promise.all([
        prisma.notification.create({
          data: {
            userId: session.teacherId,
            notificationType: 'session_completed',
            title: 'Session Completed',
            body: `You earned ${session.creditsAmount} credits`,
            data: { sessionId: session.id },
          },
        }),
        prisma.notification.create({
          data: {
            userId: session.learnerId,
            notificationType: 'session_completed',
            title: 'Session Completed',
            body: 'Please leave a review',
            data: { sessionId: session.id },
          },
        }),
      ]);
    }

    res.json({ success: true, data: updated, message: 'Session completed' });
  } catch (error) {
    next(error);
  }
});

// Get upcoming sessions
router.get('/upcoming', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const sessions = await prisma.session.findMany({
      where: {
        OR: [
          { teacherId: req.userId },
          { learnerId: req.userId },
        ],
        status: { in: ['ACCEPTED', 'IN_PROGRESS'] },
        scheduledAt: { gte: new Date() },
      },
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        },
        learner: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        },
        userSkill: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });

    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
});

// Get past sessions
router.get('/past', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const sessions = await prisma.session.findMany({
      where: {
        OR: [
          { teacherId: req.userId },
          { learnerId: req.userId },
        ],
        status: 'COMPLETED',
      },
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        },
        learner: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        },
        userSkill: {
          include: {
            skill: true,
          },
        },
        review: true,
      },
      orderBy: { completedAt: 'desc' },
    });

    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
});

// Get session requests
router.get('/requests', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const sessions = await prisma.session.findMany({
      where: {
        teacherId: req.userId,
        status: 'REQUESTED',
      },
      include: {
        learner: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
            trustScore: true,
          },
        },
        userSkill: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
});

export default router;
