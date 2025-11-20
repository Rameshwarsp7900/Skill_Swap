'use client';

import { motion } from 'framer-motion';

interface LoadingSkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  count?: number;
}

export function LoadingSkeleton({
  className = '',
  variant = 'rectangular',
  width,
  height,
  count = 1,
}: LoadingSkeletonProps) {
  const baseClasses = 'bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 animate-pulse';

  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  const style = {
    width: width || (variant === 'circular' ? '40px' : '100%'),
    height: height || (variant === 'text' ? '16px' : variant === 'circular' ? '40px' : '100px'),
  };

  if (count > 1) {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.1 }}
            className={`${baseClasses} ${variantClasses[variant]} ${className}`}
            style={style}
          />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={style}
    />
  );
}

// Message list skeleton
export function MessageListSkeleton() {
  return (
    <div className="space-y-4 p-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}
        >
          <div className="flex items-start gap-2 max-w-md">
            {i % 2 !== 0 && (
              <LoadingSkeleton variant="circular" width={40} height={40} />
            )}
            <div className="flex-1 space-y-2">
              <LoadingSkeleton height={60} />
              <LoadingSkeleton width="60%" height={16} />
            </div>
            {i % 2 === 0 && (
              <LoadingSkeleton variant="circular" width={40} height={40} />
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// User list skeleton
export function UserListSkeleton() {
  return (
    <div className="space-y-2 p-4">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
        >
          <LoadingSkeleton variant="circular" width={48} height={48} />
          <div className="flex-1 space-y-2">
            <LoadingSkeleton width="70%" height={16} />
            <LoadingSkeleton width="50%" height={12} />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// Profile skeleton
export function ProfileSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 p-6"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <LoadingSkeleton variant="circular" width={100} height={100} />
        <div className="flex-1 space-y-3">
          <LoadingSkeleton width="60%" height={24} />
          <LoadingSkeleton width="40%" height={16} />
          <LoadingSkeleton width="80%" height={16} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <LoadingSkeleton key={i} height={80} />
        ))}
      </div>

      {/* Content */}
      <div className="space-y-3">
        <LoadingSkeleton height={120} />
        <LoadingSkeleton height={120} />
        <LoadingSkeleton height={120} />
      </div>
    </motion.div>
  );
}

export default LoadingSkeleton;
