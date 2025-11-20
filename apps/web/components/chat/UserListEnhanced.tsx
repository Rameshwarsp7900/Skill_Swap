'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';

interface User {
  id: string;
  fullName: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: Date;
  unreadCount?: number;
  lastMessage?: string;
}

interface UserListEnhancedProps {
  users: User[];
  selectedUserId?: string;
  onSelectUser: (userId: string) => void;
  showSearch?: boolean;
}

export const UserListEnhanced: React.FC<UserListEnhancedProps> = ({
  users,
  selectedUserId,
  onSelectUser,
  showSearch = true,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = users.filter((user) =>
    user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 },
  };

  const formatLastSeen = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Search Bar */}
      {showSearch && (
        <div className="p-4 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
            />
            {searchQuery && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </motion.button>
            )}
          </div>
        </div>
      )}

      {/* User List */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex-1 overflow-y-auto space-y-1 p-3"
      >
        <AnimatePresence mode="popLayout">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <motion.button
                key={user.id}
                variants={itemVariants}
                layout
                whileHover={{ scale: 1.02, x: 5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectUser(user.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all duration-200 ${
                  selectedUserId === user.id
                    ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/40 shadow-lg shadow-purple-500/10'
                    : 'hover:bg-white/5 border border-transparent hover:border-white/10'
                }`}
              >
                {/* Avatar with Online Indicator */}
                <div className="relative flex-shrink-0">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.fullName}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-500/20"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg ring-2 ring-purple-500/20">
                      {user.fullName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  {/* Online Status Indicator */}
                  {user.isOnline && (
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-[#1a1d29]"
                    />
                  )}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-white font-semibold truncate text-[15px]">
                      {user.fullName}
                    </h4>
                    {user.unreadCount && user.unreadCount > 0 && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex-shrink-0 min-w-[20px] h-5 px-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
                      >
                        {user.unreadCount > 99 ? '99+' : user.unreadCount}
                      </motion.div>
                    )}
                  </div>

                  <p className="text-gray-400 text-sm truncate leading-tight">
                    {user.lastMessage || 'No messages yet'}
                  </p>

                  {/* Status Text */}
                  <p className="text-xs mt-1.5 flex items-center gap-1.5">
                    {user.isOnline ? (
                      <>
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                        <span className="text-green-400 font-medium">Online</span>
                      </>
                    ) : user.lastSeen ? (
                      <span className="text-gray-500">
                        {formatLastSeen(user.lastSeen)}
                      </span>
                    ) : (
                      <span className="text-gray-500">Offline</span>
                    )}
                  </p>
                </div>
              </motion.button>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-gray-500" />
              </div>
              <p className="text-gray-400 text-sm">No conversations found</p>
              <p className="text-gray-500 text-xs mt-1">Try a different search term</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default UserListEnhanced;