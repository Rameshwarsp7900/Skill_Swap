'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { usePullToRefresh } from '@/lib/hooks/useSwipeGesture';

interface PullToRefreshProps {
  children: ReactNode;
  onRefresh: () => Promise<void>;
  threshold?: number;
  className?: string;
}

export function PullToRefresh({
  children,
  onRefresh,
  threshold = 80,
  className = '',
}: PullToRefreshProps) {
  const {
    isRefreshing,
    pullDistance,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  } = usePullToRefresh({ onRefresh, threshold });

  const progress = Math.min(pullDistance / threshold, 1);
  const rotation = progress * 360;

  return (
    <div
      className={`relative ${className}`}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      data-scrollable
    >
      {/* Pull indicator */}
      <motion.div
        className="absolute top-0 left-0 right-0 flex items-center justify-center z-10"
        style={{
          height: pullDistance,
          opacity: progress,
        }}
      >
        <div className="bg-bg-secondary/90 backdrop-blur-sm rounded-full p-3 shadow-lg">
          <motion.div
            animate={{
              rotate: isRefreshing ? 360 : rotation,
            }}
            transition={{
              duration: isRefreshing ? 1 : 0,
              repeat: isRefreshing ? Infinity : 0,
              ease: 'linear',
            }}
          >
            <RefreshCw
              className={`w-5 h-5 ${
                progress >= 1 ? 'text-green-500' : 'text-gray-400'
              }`}
            />
          </motion.div>
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        style={{
          transform: `translateY(${pullDistance}px)`,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export default PullToRefresh;
