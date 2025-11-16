export const SKILL_CATEGORIES = [
  'Creative',
  'Technical',
  'Business',
  'Languages',
  'Lifestyle',
  'Academic',
] as const;

export const COLORS = {
  primary: '#6C5CE7',
  secondary: '#FF6B9D',
  accent: '#00D4AA',
  success: '#00E096',
  warning: '#FFB800',
  error: '#FF5757',
  background: '#F8F9FE',
  surface: '#FFFFFF',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
} as const;

export const CREDIT_PRICES = [
  { credits: 5, price: 5, bonus: 0 },
  { credits: 11, price: 10, bonus: 10 },
  { credits: 24, price: 20, bonus: 20 },
] as const;

export const MAX_CREDITS = 50;
export const STARTER_CREDITS = 10;
export const CREDITS_EXPIRY_MONTHS = 12;

export const SESSION_CANCELLATION_POLICY = {
  FREE_HOURS: 24,
  PENALTY_CREDITS: 1,
} as const;

export const TRUST_SCORE = {
  BASE: 50,
  EMAIL_VERIFIED: 5,
  ID_VERIFIED: 15,
  PHONE_VERIFIED: 5,
  COMPLETE_PROFILE: 5,
  FIVE_STAR_REVIEW: 2,
  SESSION_COMPLETED: 1,
  QUICK_RESPONSE: 1,
  LATE_CANCELLATION: -5,
  NO_SHOW: -10,
  BAD_REVIEW: -5,
  REPORT_FILED: -10,
  DISPUTE: -3,
  MIN: 0,
  MAX: 100,
} as const;

export const BONUS_CREDITS = {
  TEN_SESSIONS: 2,
  FIVE_STAR_REVIEW: 1,
  REFERRAL: 5,
  SEVEN_DAY_STREAK: 2,
  THIRTY_DAY_STREAK: 5,
} as const;

export const RATE_LIMITS = {
  LOGIN_ATTEMPTS: 5,
  LOGIN_WINDOW_MINUTES: 15,
  API_REQUESTS: 100,
  API_WINDOW_MINUTES: 15,
} as const;

export const FILE_LIMITS = {
  IMAGE_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  DOCUMENT_MAX_SIZE: 10 * 1024 * 1024, // 10MB
  VIDEO_MAX_SIZE: 50 * 1024 * 1024, // 50MB
  PROFILE_IMAGE_SIZE: 500,
} as const;

export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;
