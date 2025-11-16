import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  locationCity: z.string().min(2, 'City is required'),
  locationCountry: z.string().min(2, 'Country is required'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().min(2).optional(),
  bio: z.string().max(200).optional(),
  locationCity: z.string().min(2).optional(),
  locationCountry: z.string().min(2).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  phone: z.string().optional(),
});

export const userSkillSchema = z.object({
  skillId: z.string().uuid(),
  skillType: z.enum(['OFFERING', 'SEEKING']),
  proficiencyLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'EXPERT']),
  yearsExperience: z.number().min(0).optional(),
  portfolioUrls: z.array(z.string().url()).optional(),
  hourlyCredits: z.number().min(1).max(10).default(1),
  description: z.string().max(500).optional(),
});

export const sessionRequestSchema = z.object({
  teacherId: z.string().uuid(),
  userSkillId: z.string().uuid(),
  sessionType: z.enum(['IN_PERSON', 'REMOTE']),
  scheduledAt: z.string().datetime(),
  durationHours: z.number().min(1).max(4),
  locationName: z.string().optional(),
  locationLat: z.number().optional(),
  locationLng: z.number().optional(),
  remoteMeetingLink: z.string().url().optional(),
  sessionNotes: z.string().max(500).optional(),
});

export const reviewSchema = z.object({
  sessionId: z.string().uuid(),
  overallRating: z.number().min(1).max(5),
  teachingQualityRating: z.number().min(1).max(5).optional(),
  communicationRating: z.number().min(1).max(5).optional(),
  punctualityRating: z.number().min(1).max(5).optional(),
  reviewText: z.string().max(500).optional(),
});

export const messageSchema = z.object({
  receiverId: z.string().uuid(),
  messageText: z.string().min(1).max(2000),
  messageType: z.enum(['TEXT', 'IMAGE', 'FILE']).default('TEXT'),
  sessionId: z.string().uuid().optional(),
});

export const reportSchema = z.object({
  reportedUserId: z.string().uuid(),
  sessionId: z.string().uuid().optional(),
  reason: z.enum(['INAPPROPRIATE', 'NO_SHOW', 'HARASSMENT', 'FRAUD', 'OTHER']),
  description: z.string().min(50).max(1000),
});

export const availabilitySchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  isAvailable: z.boolean().default(true),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type UserSkillInput = z.infer<typeof userSkillSchema>;
export type SessionRequestInput = z.infer<typeof sessionRequestSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
export type AvailabilityInput = z.infer<typeof availabilitySchema>;
