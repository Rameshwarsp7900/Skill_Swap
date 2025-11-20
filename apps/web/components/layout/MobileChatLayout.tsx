'use client';

import { ReactNode, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Wifi, WifiOff } from 'lucide-react';

interface MobileChatLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
  header?: ReactNode;
  isConnected?: boolean;
  className?: string;
}

export function MobileChatLayout({
  children,
  sidebar,
  header,
  isConnected = true,
  className = '',
}: MobileChatLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={`flex h-screen bg-bg-primary ${className}`}>
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            />

            {/* Sidebar */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-bg-secondary border-r border-white/10 z-50 md:hidden overflow-y-auto"
            >
              {/* Close button */}
              <div className="absolute top-4 right-4 z-10">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </motion.button>
              </div>

              {/* Glassmorphic overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
              
              {sidebar}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-80 bg-bg-secondary border-r border-white/10 flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
        {sidebar}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        {header && (
          <div className="h-14 md:h-16 bg-bg-secondary/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-4 md:px-6 relative">
            {/* Gradient border */}
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
            
            <div className="flex items-center justify-between w-full gap-4">
              {/* Mobile menu button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSidebarOpen(true)}
                className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5 text-white" />
              </motion.button>
              
              <div className="flex-1 min-w-0">
                {header}
              </div>
              
              {/* Connection Status */}
              <div className="flex items-center gap-1 md:gap-2">
                {isConnected ? (
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="flex items-center gap-1 text-green-500"
                  >
                    <Wifi className="w-3 h-3 md:w-4 md:h-4" />
                    <span className="text-xs font-medium hidden sm:inline">Connected</span>
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="flex items-center gap-1 text-red-500"
                  >
                    <WifiOff className="w-3 h-3 md:w-4 md:h-4" />
                    <span className="text-xs font-medium hidden sm:inline">Disconnected</span>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-transparent to-white/2 pointer-events-none" />
          {children}
        </div>
      </div>
    </div>
  );
}

export default MobileChatLayout;
