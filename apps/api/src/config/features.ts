/**
 * Feature Flags Configuration
 * 
 * Control which features are enabled in the application.
 * This allows gradual rollout and easy rollback.
 */

export const featureFlags = {
  // Use Supabase for chat instead of PostgreSQL
  useSupabaseChat: process.env.USE_SUPABASE_CHAT === 'true',
  
  // Enable real-time features
  enableRealtime: process.env.ENABLE_REALTIME !== 'false',
  
  // Enable file uploads
  enableFileUploads: process.env.ENABLE_FILE_UPLOADS === 'true',
  
  // Enable message reactions
  enableReactions: process.env.ENABLE_REACTIONS === 'true',
  
  // Enable typing indicators
  enableTypingIndicators: process.env.ENABLE_TYPING_INDICATORS !== 'false',
  
  // Enable presence system
  enablePresence: process.env.ENABLE_PRESENCE !== 'false',
} as const;

/**
 * Check if a feature is enabled
 */
export function isFeatureEnabled(feature: keyof typeof featureFlags): boolean {
  return featureFlags[feature];
}

/**
 * Get all enabled features
 */
export function getEnabledFeatures(): string[] {
  return Object.entries(featureFlags)
    .filter(([_, enabled]) => enabled)
    .map(([feature]) => feature);
}

/**
 * Log feature flags on startup
 */
export function logFeatureFlags(): void {
  console.log('\n🎛️  Feature Flags:');
  console.log('─'.repeat(50));
  Object.entries(featureFlags).forEach(([feature, enabled]) => {
    const status = enabled ? '✅ ENABLED' : '❌ DISABLED';
    console.log(`  ${feature.padEnd(30)} ${status}`);
  });
  console.log('─'.repeat(50) + '\n');
}

export default featureFlags;
