/**
 * Route Index
 * 
 * Central place to import and configure all routes.
 * Handles feature flag-based route switching.
 */

import { Router } from 'express';
import { featureFlags } from '../config/features';

// Import all route modules
import authRoutes from './auth';
import userRoutes from './users';
import skillRoutes from './skills';
import sessionRoutes from './sessions';
import messageRoutes from './messages';
import messageSupabaseRoutes from './messages-supabase';
import creditRoutes from './credits';
import reviewRoutes from './reviews';
import notificationRoutes from './notifications';
import healthRoutes from './health';

const router = Router();

/**
 * Configure all application routes
 */
export function configureRoutes(app: any) {
  // Health check (always available)
  app.use('/api/health', healthRoutes);
  
  // Authentication routes
  app.use('/api/auth', authRoutes);
  
  // User routes
  app.use('/api/users', userRoutes);
  
  // Skill routes
  app.use('/api/skills', skillRoutes);
  
  // Session routes
  app.use('/api/sessions', sessionRoutes);
  
  // Message routes (switch based on feature flag)
  if (featureFlags.useSupabaseChat) {
    console.log('📨 Using Supabase for chat messages');
    app.use('/api/messages', messageSupabaseRoutes);
  } else {
    console.log('📨 Using PostgreSQL for chat messages');
    app.use('/api/messages', messageRoutes);
  }
  
  // Credit routes
  app.use('/api/credits', creditRoutes);
  
  // Review routes
  app.use('/api/reviews', reviewRoutes);
  
  // Notification routes
  app.use('/api/notifications', notificationRoutes);
  
  // 404 handler
  app.use('*', (req: any, res: any) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
      path: req.originalUrl,
    });
  });
}

export default router;
