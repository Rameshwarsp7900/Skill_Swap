// Design Tokens for SkillSwap - Glassmorphism Dark Mode Theme

export const colors = {
  // Background Layers
  bgPrimary: '#0f1117',
  bgSecondary: '#1a1d29',
  bgTertiary: '#252938',
  
  // Gradients
  gradientPrimary: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
  gradientMessage: 'linear-gradient(to bottom right, #667eea, #f093fb)',
  gradientButton: 'linear-gradient(to right, #7c3aed, #ec4899)',
  gradientPurplePink: 'linear-gradient(to right, #667eea, #f093fb)',
  
  // Accent Colors
  accentPurple: '#7c3aed',
  accentPink: '#ec4899',
  accentGreen: '#10b981',
  accentBlue: '#3b82f6',
  accentYellow: '#fbbf24',
  accentRed: '#ef4444',
  
  // Text Colors
  textPrimary: '#f9fafb',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  
  // Glass Effect
  glassBg: 'rgba(255, 255, 255, 0.1)',
  glassBorder: 'rgba(255, 255, 255, 0.2)',
  glassHover: 'rgba(255, 255, 255, 0.15)',
  
  // Status Colors
  online: '#10b981',
  offline: '#6b7280',
  away: '#fbbf24',
  
  // Message Colors
  messageSent: 'linear-gradient(to bottom right, #667eea, #f093fb)',
  messageReceived: 'rgba(255, 255, 255, 0.1)',
} as const;

export const typography = {
  // Font Families
  fontBody: "'Inter', system-ui, -apple-system, sans-serif",
  fontHeading: "'Space Grotesk', sans-serif",
  fontMono: "'Fira Code', 'Courier New', monospace",
  
  // Font Sizes
  textXs: '12px',
  textSm: '14px',
  textBase: '16px',
  textLg: '18px',
  textXl: '20px',
  text2xl: '24px',
  text3xl: '30px',
  text4xl: '36px',
  
  // Font Weights
  fontNormal: 400,
  fontMedium: 500,
  fontSemibold: 600,
  fontBold: 700,
  
  // Line Heights
  lineHeightTight: 1.25,
  lineHeightNormal: 1.5,
  lineHeightRelaxed: 1.75,
} as const;

export const spacing = {
  space1: '4px',
  space2: '8px',
  space3: '12px',
  space4: '16px',
  space5: '20px',
  space6: '24px',
  space8: '32px',
  space10: '40px',
  space12: '48px',
  space16: '64px',
  space20: '80px',
} as const;

export const borderRadius = {
  radiusSm: '8px',
  radiusMd: '12px',
  radiusLg: '16px',
  radiusXl: '20px',
  radius2xl: '24px',
  radius3xl: '32px',
  radiusFull: '9999px',
} as const;

export const shadows = {
  shadowSm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  shadowMd: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  shadowLg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  shadowXl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  shadow2xl: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  shadowGlow: '0 0 20px rgba(124, 58, 237, 0.5)',
  shadowGlowPink: '0 0 20px rgba(236, 72, 153, 0.5)',
} as const;

export const animations = {
  // Durations
  durationFast: '150ms',
  durationNormal: '300ms',
  durationSlow: '500ms',
  
  // Easing Functions
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  easeSpring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
} as const;

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// Social Media Brand Colors
export const socialColors = {
  facebook: 'linear-gradient(135deg, #1877f2 0%, #0c63d4 100%)',
  twitter: 'linear-gradient(135deg, #1da1f2 0%, #0d8bd9 100%)',
  instagram: 'linear-gradient(135deg, #f58529 0%, #dd2a7b 50%, #8134af 100%)',
  linkedin: 'linear-gradient(135deg, #0077b5 0%, #005885 100%)',
  github: 'linear-gradient(135deg, #6e5494 0%, #4c3a6d 100%)',
  youtube: 'linear-gradient(135deg, #ff0000 0%, #cc0000 100%)',
} as const;

// Utility function to create glassmorphic styles
export const glassEffect = {
  background: colors.glassBg,
  backdropFilter: 'blur(10px)',
  border: `1px solid ${colors.glassBorder}`,
  boxShadow: shadows.shadowLg,
};

// Utility function for gradient text
export const gradientText = {
  background: colors.gradientPurplePink,
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

// Export all tokens as a single object
export const designTokens = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animations,
  breakpoints,
  socialColors,
  glassEffect,
  gradientText,
} as const;

export default designTokens;
