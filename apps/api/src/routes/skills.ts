import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../utils/db';
import { AppError } from '../middleware/error-handler';
import { userSkillSchema } from '@skillswap/shared';

const router = Router();

// Get all skills
router.get('/', async (req, res, next) => {
  try {
    const { category } = req.query;
    
    const skills = await prisma.skill.findMany({
      where: {
        isActive: true,
        ...(category && { category: category as string }),
      },
      orderBy: { name: 'asc' },
    });

    res.json({ success: true, data: skills });
  } catch (error) {
    next(error);
  }
});

// Search skills
router.get('/search', async (req, res, next) => {
  try {
    const { q } = req.query;
    
    const skills = await prisma.skill.findMany({
      where: {
        isActive: true,
        name: {
          contains: q as string,
          mode: 'insensitive',
        },
      },
      take: 10,
    });

    res.json({ success: true, data: skills });
  } catch (error) {
    next(error);
  }
});

// Get skill categories
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await prisma.skill.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { category: true },
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
});

// Add user skill
router.post('/user-skills', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validation = userSkillSchema.safeParse(req.body);
    if (!validation.success) {
      throw new AppError(validation.error.errors[0].message, 400);
    }

    const userSkill = await prisma.userSkill.create({
      data: {
        ...validation.data,
        userId: req.userId!,
      },
      include: {
        skill: true,
      },
    });

    res.status(201).json({
      success: true,
      data: userSkill,
      message: 'Skill added successfully',
    });
  } catch (error) {
    next(error);
  }
});

// Get my skills
router.get('/user-skills/my-skills', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const userSkills = await prisma.userSkill.findMany({
      where: { userId: req.userId },
      include: { skill: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: userSkills });
  } catch (error) {
    next(error);
  }
});

// Update user skill
router.put('/user-skills/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const userSkill = await prisma.userSkill.findUnique({
      where: { id: req.params.id },
    });

    if (!userSkill || userSkill.userId !== req.userId) {
      throw new AppError('Skill not found', 404);
    }

    const updated = await prisma.userSkill.update({
      where: { id: req.params.id },
      data: req.body,
      include: { skill: true },
    });

    res.json({ success: true, data: updated, message: 'Skill updated successfully' });
  } catch (error) {
    next(error);
  }
});

// Delete user skill
router.delete('/user-skills/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const userSkill = await prisma.userSkill.findUnique({
      where: { id: req.params.id },
    });

    if (!userSkill || userSkill.userId !== req.userId) {
      throw new AppError('Skill not found', 404);
    }

    await prisma.userSkill.delete({
      where: { id: req.params.id },
    });

    res.json({ success: true, message: 'Skill deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Get user's skills
router.get('/users/:userId/skills', async (req, res, next) => {
  try {
    const userSkills = await prisma.userSkill.findMany({
      where: { userId: req.params.userId },
      include: { skill: true },
    });

    res.json({ success: true, data: userSkills });
  } catch (error) {
    next(error);
  }
});

export default router;
