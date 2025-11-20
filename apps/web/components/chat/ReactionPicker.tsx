'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ReactionPickerProps {
  onReactionSelect: (emoji: string) => void;
  isVisible: boolean;
  position?: 'top' | 'bottom';
  className?: string;
}

const REACTION_EMOJIS = [
  { emoji: '❤️', label: 'Love' },
  { emoji: '👍', label: 'Like' },
  { emoji: '😂', label: 'Laugh' },
  { emoji: '😮', label: 'Wow' },
  { emoji: '😢', label: 'Sad' },
  { emoji: '🎉', label: 'Celebrate' },
];

export function ReactionPicker({
  onReactionSelect,
  isVisible,
  position = 'top',
  className = '',
}: ReactionPickerProps) {
  const [hoveredEmoji, setHoveredEmoji] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: position === 'top' ? 10 : -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: position === 'top' ? 10 : -10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={`
            absolute ${position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'}
            left-1/2 -translate-x-1/2
            bg-bg-tertiary/90 backdrop-blur-md
            border border-white/20
            rounded-full px-3 py-2
            shadow-lg shadow-black/20
            z-50
            ${className}
          `}
        >
          {/* Arrow */}
          <div
            className={`
              absolute left-1/2 -translate-x-1/2 w-2 h-2
              bg-bg-tertiary border-white/20
              ${position === 'top' ? 'top-full -mt-1 border-b border-r' : 'bottom-full -mb-1 border-t border-l'}
              rotate-45
            `}
          />
          
          <div className="flex items-center gap-1">
            {REACTION_EMOJIS.map((reaction, index) => (
              <motion.button
                key={reaction.emoji}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05, duration: 0.2 }}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onReactionSelect(reaction.emoji)}
                onMouseEnter={() => setHoveredEmoji(reaction.emoji)}
                onMouseLeave={() => setHoveredEmoji(null)}
                className="
                  relative p-2 rounded-full
                  hover:bg-white/10
                  transition-colors duration-200
                  text-lg
                "
                title={reaction.label}
              >
                {reaction.emoji}
                
                {/* Glow effect on hover */}
                {hoveredEmoji === reaction.emoji && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 bg-white/20 rounded-full -z-10"
                  />
                )}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ReactionPicker;
