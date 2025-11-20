'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface TypingIndicatorEnhancedProps {
  userName: string;
  userAvatar?: string;
}

export const TypingIndicatorEnhanced: React.FC<TypingIndicatorEnhancedProps> = ({
  userName,
  userAvatar,
}) => {
  const dotVariants = {
    animate: {
      scale: [1, 1.2, 1],
      transition: {
        duration: 0.6,
        repeat: Infinity,
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="flex items-center gap-3 px-4 py-2"
    >
      {/* Avatar */}
      {userAvatar ? (
        <img
          src={userAvatar}
          alt={userName}
          className="w-8 h-8 rounded-full object-cover"
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
          {userName.charAt(0)}
        </div>
      )}

      {/* Typing Animation */}
      <div className="flex items-center gap-1 bg-white/90 backdrop-blur-md rounded-3xl px-4 py-2 border border-white/20">
        <motion.div
          variants={dotVariants}
          animate="animate"
          className="w-2 h-2 bg-purple-500 rounded-full"
        />
        <motion.div
          variants={dotVariants}
          animate="animate"
          transition={{ delay: 0.2 }}
          className="w-2 h-2 bg-purple-500 rounded-full"
        />
        <motion.div
          variants={dotVariants}
          animate="animate"
          transition={{ delay: 0.4 }}
          className="w-2 h-2 bg-purple-500 rounded-full"
        />
      </div>

      {/* Text */}
      <span className="text-gray-600 text-sm font-medium">{userName} is typing...</span>
    </motion.div>
  );
};

export default TypingIndicatorEnhanced;