'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Wifi, WifiOff } from 'lucide-react';

interface ChatLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
  header?: ReactNode;
  isConnected?: boolean;
  className?: string;
}

export function ChatLayout({
  children,
  sidebar,
  header,
  isConnected = true,
  className = '',
}: ChatLayoutProps) {
  return (
    <div className={`flex h-screen bg-bg-primary ${className}`}>
      {/* Sidebar */}
      <motion.div
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-80 bg-bg-secondary border-r border-white/10 flex flex-col relative overflow-hidden"
      >
        {/* Glassmorphic overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
        
        {sidebar}
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* Glassmorphic Header */}
        {header && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-16 bg-bg-secondary/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 relative"
          >
            {/* Gradient border */}
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
            
            <div className="flex items-center justify-between w-full">
              {header}
              
              {/* Connection Status */}
              <div className="flex items-center gap-2">
                {isConnected ? (
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="flex items-center gap-1 text-green-500"
                  >
                    <Wifi className="w-4 h-4" />
                    <span className="text-xs font-medium">Connected</span>
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="flex items-center gap-1 text-red-500"
                  >
                    <WifiOff className="w-4 h-4" />
                    <span className="text-xs font-medium">Disconnected</span>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex-1 relative overflow-hidden"
        >
          {/* Glassmorphic overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-transparent to-white/2 pointer-events-none" />
          
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export default ChatLayout;
