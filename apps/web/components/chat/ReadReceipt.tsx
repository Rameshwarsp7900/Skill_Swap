'use client';

import { motion } from 'framer-motion';
import { Check, CheckCheck } from 'lucide-react';

interface ReadReceiptProps {
  status: 'sending' | 'sent' | 'delivered' | 'read';
  className?: string;
  size?: 'sm' | 'md';
}

export function ReadReceipt({ status, className = '', size = 'sm' }: ReadReceiptProps) {
  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';

  if (status === 'sending') {
    return (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className={`${iconSize} ${className}`}
      >
        <div className="w-full h-full border-2 border-gray-400 border-t-transparent rounded-full" />
      </motion.div>
    );
  }

  if (status === 'sent' || status === 'delivered') {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={className}
      >
        <Check className={`${iconSize} text-gray-400`} />
      </motion.div>
    );
  }

  if (status === 'read') {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={className}
      >
        <motion.div
          animate={{
            color: ['#9ca3af', '#10b981', '#9ca3af'],
          }}
          transition={{ duration: 1, times: [0, 0.5, 1] }}
        >
          <CheckCheck className={`${iconSize} text-green-500`} />
        </motion.div>
      </motion.div>
    );
  }

  return null;
}

// Animated read receipt with transition
interface AnimatedReadReceiptProps {
  isRead: boolean;
  className?: string;
}

export function AnimatedReadReceipt({ isRead, className = '' }: AnimatedReadReceiptProps) {
  return (
    <motion.div
      animate={{
        scale: isRead ? [1, 1.2, 1] : 1,
      }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      {isRead ? (
        <motion.div
          initial={{ opacity: 0, x: -5 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          <CheckCheck className="w-4 h-4 text-green-500" />
        </motion.div>
      ) : (
        <Check className="w-4 h-4 text-gray-400" />
      )}
    </motion.div>
  );
}

// Read receipt with timestamp
interface ReadReceiptWithTimeProps {
  status: 'sending' | 'sent' | 'delivered' | 'read';
  timestamp?: string;
  readAt?: string;
  className?: string;
}

export function ReadReceiptWithTime({
  status,
  timestamp,
  readAt,
  className = '',
}: ReadReceiptWithTimeProps) {
  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className={`flex items-center gap-1 text-xs ${className}`}>
      <span className="text-gray-400">{formatTime(timestamp)}</span>
      <ReadReceipt status={status} size="sm" />
      {status === 'read' && readAt && (
        <motion.span
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          className="text-green-500 ml-1"
        >
          Read {formatTime(readAt)}
        </motion.span>
      )}
    </div>
  );
}

// Bulk read indicator (for conversation list)
interface BulkReadIndicatorProps {
  unreadCount: number;
  className?: string;
}

export function BulkReadIndicator({ unreadCount, className = '' }: BulkReadIndicatorProps) {
  if (unreadCount === 0) return null;

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0 }}
      whileHover={{ scale: 1.1 }}
      className={`
        flex items-center justify-center
        min-w-[20px] h-5 px-1.5
        bg-gradient-to-r from-purple-500 to-pink-500
        text-white text-xs font-bold
        rounded-full
        ${className}
      `}
    >
      {unreadCount > 99 ? '99+' : unreadCount}
    </motion.div>
  );
}

export default ReadReceipt;
