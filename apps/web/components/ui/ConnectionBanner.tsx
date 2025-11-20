'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, RefreshCw, AlertCircle } from 'lucide-react';

interface ConnectionBannerProps {
  isConnected: boolean;
  isReconnecting?: boolean;
  reconnectAttempt?: number;
  onRetry?: () => void;
  className?: string;
}

export function ConnectionBanner({
  isConnected,
  isReconnecting = false,
  reconnectAttempt = 0,
  onRetry,
  className = '',
}: ConnectionBannerProps) {
  // Don't show banner when connected
  if (isConnected && !isReconnecting) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={`
          fixed top-0 left-0 right-0 z-50
          ${className}
        `}
      >
        <div
          className={`
            px-4 py-3
            backdrop-blur-md
            border-b
            ${
              isReconnecting
                ? 'bg-yellow-500/20 border-yellow-500/30'
                : 'bg-red-500/20 border-red-500/30'
            }
          `}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {/* Icon */}
              {isReconnecting ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                >
                  <RefreshCw className="w-5 h-5 text-yellow-400" />
                </motion.div>
              ) : (
                <WifiOff className="w-5 h-5 text-red-400" />
              )}

              {/* Message */}
              <div>
                <p className="text-white font-medium text-sm">
                  {isReconnecting
                    ? `Reconnecting... (Attempt ${reconnectAttempt}/5)`
                    : 'Connection Lost'}
                </p>
                <p className="text-gray-300 text-xs">
                  {isReconnecting
                    ? 'Please wait while we restore your connection'
                    : 'Unable to connect to the server'}
                </p>
              </div>
            </div>

            {/* Retry Button */}
            {!isReconnecting && onRetry && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onRetry}
                className="
                  flex items-center gap-2 px-4 py-2
                  bg-white/10 hover:bg-white/20
                  border border-white/20
                  rounded-lg
                  text-white text-sm font-medium
                  transition-colors
                "
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Compact connection indicator (for header)
interface ConnectionIndicatorProps {
  isConnected: boolean;
  isReconnecting?: boolean;
  className?: string;
}

export function ConnectionIndicator({
  isConnected,
  isReconnecting = false,
  className = '',
}: ConnectionIndicatorProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {isConnected && !isReconnecting ? (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center gap-1.5 text-green-500"
        >
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="text-xs font-medium">Connected</span>
        </motion.div>
      ) : isReconnecting ? (
        <motion.div
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center gap-1.5 text-yellow-500"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <RefreshCw className="w-3 h-3" />
          </motion.div>
          <span className="text-xs font-medium">Reconnecting...</span>
        </motion.div>
      ) : (
        <motion.div
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="flex items-center gap-1.5 text-red-500"
        >
          <AlertCircle className="w-3 h-3" />
          <span className="text-xs font-medium">Disconnected</span>
        </motion.div>
      )}
    </div>
  );
}

// Connection status dot (minimal indicator)
export function ConnectionDot({ isConnected, className = '' }: { isConnected: boolean; className?: string }) {
  return (
    <motion.div
      animate={{
        scale: isConnected ? [1, 1.2, 1] : 1,
        opacity: isConnected ? 1 : 0.5,
      }}
      transition={{
        duration: 2,
        repeat: isConnected ? Infinity : 0,
      }}
      className={`
        w-2 h-2 rounded-full
        ${isConnected ? 'bg-green-500' : 'bg-red-500'}
        ${className}
      `}
    />
  );
}

export default ConnectionBanner;
