'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Reaction {
  emoji: string;
  count: number;
  users: string[];
  hasReacted: boolean;
}

interface MessageReactionsProps {
  reactions: Reaction[];
  onReactionToggle: (emoji: string) => void;
  onReactionHover?: (reaction: Reaction | null) => void;
  className?: string;
  compact?: boolean;
}

export function MessageReactions({
  reactions,
  onReactionToggle,
  onReactionHover,
  className = '',
  compact = false,
}: MessageReactionsProps) {
  const [hoveredReaction, setHoveredReaction] = useState<Reaction | null>(null);

  if (!reactions.length) return null;

  const handleReactionHover = (reaction: Reaction | null) => {
    setHoveredReaction(reaction);
    onReactionHover?.(reaction);
  };

  return (
    <div className={`flex flex-wrap gap-1 mt-1 relative ${className}`}>
      <AnimatePresence>
        {reactions.map((reaction) => (
          <motion.button
            key={reaction.emoji}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onReactionToggle(reaction.emoji)}
            onMouseEnter={() => handleReactionHover(reaction)}
            onMouseLeave={() => handleReactionHover(null)}
            className={`
              relative flex items-center gap-1
              ${compact ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-sm'}
              rounded-full
              border transition-all duration-200
              ${
                reaction.hasReacted
                  ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
                  : 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10 hover:border-white/30'
              }
            `}
          >
            <span className={compact ? 'text-xs' : 'text-sm'}>
              {reaction.emoji}
            </span>
            <span className="font-medium">{reaction.count}</span>
            
            {/* Glow effect when reacted */}
            {reaction.hasReacted && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-purple-500/10 rounded-full -z-10"
              />
            )}
          </motion.button>
        ))}
      </AnimatePresence>
      
      {/* Tooltip */}
      <AnimatePresence>
        {hoveredReaction && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="
              absolute bottom-full mb-2 left-0
              bg-bg-tertiary/95 backdrop-blur-sm
              border border-white/20
              rounded-lg px-3 py-2
              shadow-lg
              z-50
              min-w-max
            "
          >
            <div className="text-sm text-white">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{hoveredReaction.emoji}</span>
                <span className="font-medium">{hoveredReaction.count}</span>
              </div>
              <div className="text-xs text-gray-300">
                {hoveredReaction.users.length > 3
                  ? `${hoveredReaction.users.slice(0, 3).join(', ')} and ${hoveredReaction.users.length - 3} others`
                  : hoveredReaction.users.join(', ')}
              </div>
            </div>
            
            {/* Arrow */}
            <div className="absolute top-full left-4 -mt-1 w-2 h-2 bg-bg-tertiary border-white/20 border-b border-r rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MessageReactions;
