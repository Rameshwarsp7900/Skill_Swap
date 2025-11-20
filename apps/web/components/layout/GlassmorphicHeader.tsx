'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassmorphicHeaderProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function GlassmorphicHeader({
  children,
  title,
  subtitle,
  actions,
  className = '',
}: GlassmorphicHeaderProps) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`relative bg-bg-secondary/80 backdrop-blur-md border-b border-white/10 ${className}`}
    >
      {/* Gradient background overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-transparent to-pink-500/10" />
      
      {/* Animated gradient border */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, #7c3aed, #ec4899, transparent)',
        }}
        animate={{
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      
      <div className="relative z-10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {title && (
              <div>
                <h1 className="text-xl font-heading font-semibold text-white">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
                )}
              </div>
            )}
            {children}
          </div>
          
          {actions && (
            <div className="flex items-center space-x-2">
              {actions}
            </div>
          )}
        </div>
      </div>
    </motion.header>
  );
}

export default GlassmorphicHeader;
