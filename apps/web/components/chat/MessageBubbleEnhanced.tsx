'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CheckCheck, MoreVertical, Smile, Copy, Reply, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Message {
  id: string;
  senderId: string;
  content: string;
  createdAt: Date;
  readAt?: Date;
  sender: {
    id: string;
    fullName: string;
    avatar?: string;
  };
}

interface MessageBubbleEnhancedProps {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
  onReact?: (emoji: string) => void;
  onDelete?: () => void;
  onReply?: () => void;
}

const EMOJI_REACTIONS = ['❤️', '👍', '😂', '😮', '🔥', '😢'];

export const MessageBubbleEnhanced: React.FC<MessageBubbleEnhancedProps> = ({
  message,
  isOwn,
  showAvatar,
  onReact,
  onDelete,
  onReply,
}) => {
  const [showReactions, setShowReactions] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const reactionsRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
      if (reactionsRef.current && !reactionsRef.current.contains(event.target as Node)) {
        setShowReactions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex items-end gap-2 group ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      {showAvatar && !isOwn && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          {message.sender.fullName.charAt(0)}
        </div>
      )}

      {!showAvatar && !isOwn && <div className="w-8 flex-shrink-0" />}

      {/* Message Bubble */}
      <div className={`relative max-w-[70%] ${isOwn ? 'ml-auto' : 'mr-auto'}`}>
        {/* Main Bubble */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`px-5 py-3 rounded-3xl shadow-lg transition-all duration-200 ${
            isOwn
              ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-tr-md'
              : 'bg-white/90 backdrop-blur-md text-gray-800 rounded-tl-md border border-white/20'
          }`}
        >
          <p className="text-[15px] leading-relaxed break-words">{message.content}</p>

          {/* Time and Read Status */}
          <div
            className={`flex items-center justify-end gap-2 mt-1 text-xs ${
              isOwn ? 'text-white/70' : 'text-gray-500'
            }`}
          >
            <span>{formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}</span>
            {isOwn && (
              <>
                {message.readAt ? (
                  <CheckCheck className="w-4 h-4 text-white/90" />
                ) : (
                  <Check className="w-4 h-4 text-white/50" />
                )}
              </>
            )}
          </div>
        </motion.div>

        {/* Hover Actions */}
        <div
          className={`absolute -top-10 ${
            isOwn ? 'right-0' : 'left-0'
          } opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-2`}
        >
          {/* Reaction Picker */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowReactions(!showReactions)}
            className="bg-white/95 backdrop-blur-sm rounded-full shadow-lg p-2 hover:shadow-xl transition-all"
            title="Add reaction"
            aria-label="Add reaction"
          >
            <Smile className="w-4 h-4 text-gray-600" />
          </motion.button>

          {/* More Menu */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowMenu(!showMenu)}
            className="bg-white/95 backdrop-blur-sm rounded-full shadow-lg p-2 hover:shadow-xl transition-all"
            title="More options"
            aria-label="More options"
          >
            <MoreVertical className="w-4 h-4 text-gray-600" />
          </motion.button>
        </div>

        {/* Reaction Picker Dropdown */}
        <AnimatePresence>
          {showReactions && (
            <motion.div
              ref={reactionsRef}
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={`absolute -top-14 ${
                isOwn ? 'right-0' : 'left-0'
              } bg-white/95 backdrop-blur-md rounded-full shadow-2xl flex gap-1 p-2 z-50 border border-gray-200`}
            >
              {EMOJI_REACTIONS.map((emoji, index) => (
                <motion.button
                  key={emoji}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.3, rotate: 10 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    onReact?.(emoji);
                    setShowReactions(false);
                  }}
                  className="text-xl hover:bg-gray-100 rounded-full p-2 transition-colors"
                  aria-label={`React with ${emoji}`}
                >
                  {emoji}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* More Menu Dropdown */}
        <AnimatePresence>
          {showMenu && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={`absolute -top-2 ${
                isOwn ? 'right-12' : 'left-12'
              } bg-white/95 backdrop-blur-md rounded-xl shadow-2xl z-50 min-w-[180px] border border-gray-200 overflow-hidden`}
            >
              <div className="py-1">
                {/* Reply */}
                {onReply && (
                  <button
                    onClick={() => {
                      onReply();
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-gray-700 hover:bg-purple-50 transition-colors text-sm flex items-center gap-3"
                  >
                    <Reply className="w-4 h-4" />
                    Reply
                  </button>
                )}

                {/* Copy */}
                <button
                  onClick={() => {
                    handleCopy();
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-gray-700 hover:bg-purple-50 transition-colors text-sm flex items-center gap-3"
                >
                  <Copy className="w-4 h-4" />
                  {copied ? 'Copied!' : 'Copy'}
                </button>

                {/* Delete (only for own messages) */}
                {isOwn && (
                  <>
                    <div className="h-px bg-gray-200 my-1" />
                    <button
                      onClick={() => {
                        onDelete?.();
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors text-sm flex items-center gap-3"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default MessageBubbleEnhanced;