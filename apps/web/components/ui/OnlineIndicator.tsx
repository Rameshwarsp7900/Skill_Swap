'use client';

import { motion } from 'framer-motion';
import { PresenceState } from '@/lib/hooks/useOnlinePresence';

interface OnlineIndicatorProps {
  status: PresenceState;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-2 h-2',
  md: 'w-3 h-3',
  lg: 'w-4 h-4',
};

const statusColors = {
  online: 'bg-green-500',
  away: 'bg-yellow-500',
  offline: 'bg-gray-500',
};

const statusLabels = {
  online: 'Online',
  away: 'Away',
  offline: 'Offline',
};

export function OnlineIndicator({
  status,
  size = 'md',
  showLabel = false,
  className = '',
}: OnlineIndicatorProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative">
        {/* Status dot */}
        <motion.div
          className={`${sizeClasses[size]} ${statusColors[status]} rounded-full`}
          animate={status === 'online' ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        />
        {/* Pulsing ring for online status */}
        {status === 'online' && (
          <motion.div
            className={`absolute inset-0 ${statusColors[status]} rounded-full opacity-50`}
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>
      {showLabel && (
        <span className="text-xs text-gray-400">{statusLabels[status]}</span>
      )}
    </div>
  );
}

export default OnlineIndicator;
