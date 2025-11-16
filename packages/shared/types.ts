export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type SkillType = 'OFFERING' | 'SEEKING';
export type ProficiencyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT';
export type SessionType = 'IN_PERSON' | 'REMOTE';
export type SessionStatus = 'REQUESTED' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
export type TransactionType = 'SESSION_COMPLETE' | 'ADMIN_GRANT' | 'REFUND' | 'PURCHASE' | 'BONUS';
export type MessageType = 'TEXT' | 'IMAGE' | 'FILE';
export type ReportReason = 'INAPPROPRIATE' | 'NO_SHOW' | 'HARASSMENT' | 'FRAUD' | 'OTHER';
export type ReportStatus = 'PENDING' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';

export interface User {
  id: string;
  email: string;
  phone?: string;
  fullName: string;
  profileImageUrl?: string;
  videoIntroUrl?: string;
  bio?: string;
  locationCity: string;
  locationCountry: string;
  lat?: number;
  lng?: number;
  verificationStatus: VerificationStatus;
  trustScore: number;
  creditsBalance: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
  responseTime?: number;
  isActive: boolean;
  lastActiveAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Skill {
  id: string;
  name: string;
  slug: string;
  category: string;
  subcategory?: string;
  description?: string;
  iconUrl?: string;
  isActive: boolean;
  createdAt: Date;
}

export interface UserSkill {
  id: string;
  userId: string;
  skillId: string;
  skillType: SkillType;
  proficiencyLevel: ProficiencyLevel;
  yearsExperience?: number;
  portfolioUrls: string[];
  hourlyCredits: number;
  description?: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  skill?: Skill;
}

export interface Session {
  id: string;
  teacherId: string;
  learnerId: string;
  userSkillId: string;
  sessionType: SessionType;
  status: SessionStatus;
  scheduledAt: Date;
  durationHours: number;
  locationName?: string;
  locationLat?: number;
  locationLng?: number;
  remoteMeetingLink?: string;
  creditsAmount: number;
  sessionNotes?: string;
  teacherCheckedInAt?: Date;
  learnerCheckedInAt?: Date;
  teacherCheckedOutAt?: Date;
  learnerCheckedOutAt?: Date;
  verificationPhotoUrl?: string;
  completedAt?: Date;
  cancelledAt?: Date;
  cancellationReason?: string;
  disputeReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  sessionId: string;
  reviewerId: string;
  revieweeId: string;
  overallRating: number;
  teachingQualityRating?: number;
  communicationRating?: number;
  punctualityRating?: number;
  reviewText?: string;
  isFlagged: boolean;
  flagReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SearchFilters {
  q?: string;
  category?: string;
  lat?: number;
  lng?: number;
  radius?: number;
  skillLevel?: ProficiencyLevel;
  page?: number;
  limit?: number;
  sortBy?: 'distance' | 'rating' | 'responseTime' | 'recent';
}
