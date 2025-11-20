'use client';

import { motion } from 'framer-motion';
import { MessageCircle, Users, Sparkles, ArrowRight } from 'lucide-react';

interface EmptyStateProps {
  type?: 'no-conversations' | 'no-messages' | 'no-selection';
  userName?: string;
  onAction?: () => void;
  actionLabel?: string;
}

export function EmptyState({
  type = 'no-selection',
  userName,
  onAction,
  actionLabel = 'Start Chatting',
}: EmptyStateProps) {
  const variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  if (type === 'no-conversations') {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        animate="visible"
        className="flex flex-col items-center justify-center h-full p-8 text-center"
      >
        <motion.div
          variants={itemVariants}
          className="relative mb-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center">
            <Users className="w-12 h-12 text-purple-400" />
          </div>
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full -z-10"
          />
        </motion.div>

        <motion.h3
          variants={itemVariants}
          className="text-2xl font-heading font-semibold text-white mb-2"
        >
          No Conversations Yet
        </motion.h3>

        <motion.p
          variants={itemVariants}
          className="text-gray-400 mb-6 max-w-md"
        >
          Start connecting with other users to exchange skills and knowledge. Your conversations will appear here.
        </motion.p>

        {onAction && (
          <motion.button
            variants={itemVariants}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAction}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-full shadow-lg hover:shadow-xl hover:shadow-purple-500/20 transition-all"
          >
            {actionLabel}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}
      </motion.div>
    );
  }

  if (type === 'no-messages') {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        animate="visible"
        className="flex flex-col items-center justify-center h-full p-8 text-center"
      >
        <motion.div
          variants={itemVariants}
          className="relative mb-6"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center">
            <MessageCircle className="w-10 h-10 text-purple-400" />
          </div>
          <motion.div
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute -inset-2 border-2 border-dashed border-purple-500/20 rounded-full"
          />
        </motion.div>

        <motion.h3
          variants={itemVariants}
          className="text-xl font-heading font-semibold text-white mb-2"
        >
          {userName ? `Start chatting with ${userName}` : 'No Messages Yet'}
        </motion.h3>

        <motion.p
          variants={itemVariants}
          className="text-gray-400 max-w-sm"
        >
          Send a message to start the conversation. Share your skills, ask questions, or just say hello!
        </motion.p>
      </motion.div>
    );
  }

  // no-selection
  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center justify-center h-full p-8 text-center"
    >
      <motion.div
        variants={itemVariants}
        className="relative mb-6"
      >
        <motion.div
          animate={{
            y: [0, -10, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="w-24 h-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center"
        >
          <Sparkles className="w-12 h-12 text-purple-400" />
        </motion.div>
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl blur-xl -z-10"
        />
      </motion.div>

      <motion.h3
        variants={itemVariants}
        className="text-2xl font-heading font-semibold text-white mb-2"
      >
        Welcome to SkillSwap Chat
      </motion.h3>

      <motion.p
        variants={itemVariants}
        className="text-gray-400 mb-4 max-w-md"
      >
        Select a conversation from the sidebar to start messaging
      </motion.p>

      <motion.div
        variants={itemVariants}
        className="flex flex-wrap gap-3 justify-center mt-4"
      >
        {[
          { icon: '💬', label: 'Real-time messaging' },
          { icon: '📎', label: 'File sharing' },
          { icon: '😊', label: 'Reactions' },
        ].map((feature, index) => (
          <motion.div
            key={feature.label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full"
          >
            <span className="text-lg">{feature.icon}</span>
            <span className="text-sm text-gray-300">{feature.label}</span>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default EmptyState;
