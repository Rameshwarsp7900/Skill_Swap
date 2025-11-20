'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Keyboard, Eye, Volume2, X } from 'lucide-react';

interface AccessibilityHelperProps {
  showOnMount?: boolean;
}

export function AccessibilityHelper({ showOnMount = false }: AccessibilityHelperProps) {
  const [isOpen, setIsOpen] = useState(showOnMount);
  const [hasSeenHelper, setHasSeenHelper] = useState(false);

  useEffect(() => {
    // Check if user has seen the helper before
    const seen = localStorage.getItem('accessibility-helper-seen');
    if (!seen && showOnMount) {
      setIsOpen(true);
      setHasSeenHelper(false);
    } else {
      setHasSeenHelper(true);
    }
  }, [showOnMount]);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('accessibility-helper-seen', 'true');
    setHasSeenHelper(true);
  };

  const shortcuts = [
    {
      icon: Keyboard,
      keys: ['Tab'],
      description: 'Navigate between elements',
    },
    {
      icon: Keyboard,
      keys: ['Enter'],
      description: 'Activate buttons and links',
    },
    {
      icon: Keyboard,
      keys: ['Esc'],
      description: 'Close dialogs and menus',
    },
    {
      icon: Keyboard,
      keys: ['Ctrl', 'Enter'],
      description: 'Send message',
    },
    {
      icon: Keyboard,
      keys: ['/', '?'],
      description: 'Focus search',
    },
  ];

  return (
    <>
      {/* Helper Button */}
      {hasSeenHelper && !isOpen && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 z-50 p-3 bg-purple-500 hover:bg-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all"
          aria-label="Show accessibility shortcuts"
          title="Keyboard shortcuts"
        >
          <Keyboard className="w-5 h-5" />
        </motion.button>
      )}

      {/* Helper Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
            >
              <div className="bg-bg-secondary/95 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-b border-white/10 p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-heading font-semibold text-white mb-1">
                        Accessibility Features
                      </h3>
                      <p className="text-sm text-gray-300">
                        Keyboard shortcuts and navigation tips
                      </p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={handleClose}
                      className="p-2 hover:bg-white/10 rounded-full transition-colors"
                      aria-label="Close"
                    >
                      <X className="w-5 h-5 text-gray-400" />
                    </motion.button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                  {/* Keyboard Shortcuts */}
                  <div>
                    <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                      <Keyboard className="w-4 h-4" />
                      Keyboard Shortcuts
                    </h4>
                    <div className="space-y-3">
                      {shortcuts.map((shortcut, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center justify-between gap-4"
                        >
                          <span className="text-sm text-gray-300">
                            {shortcut.description}
                          </span>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {shortcut.keys.map((key, i) => (
                              <span key={i} className="flex items-center gap-1">
                                <kbd className="px-2 py-1 bg-white/10 border border-white/20 rounded text-xs font-mono text-white">
                                  {key}
                                </kbd>
                                {i < shortcut.keys.length - 1 && (
                                  <span className="text-gray-500 text-xs">+</span>
                                )}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Screen Reader Support */}
                  <div>
                    <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                      <Volume2 className="w-4 h-4" />
                      Screen Reader Support
                    </h4>
                    <p className="text-sm text-gray-300">
                      This application is optimized for screen readers with proper ARIA labels and semantic HTML.
                    </p>
                  </div>

                  {/* Visual Accessibility */}
                  <div>
                    <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      Visual Accessibility
                    </h4>
                    <p className="text-sm text-gray-300">
                      High contrast colors and clear focus indicators help with navigation and readability.
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="bg-white/5 border-t border-white/10 p-4">
                  <p className="text-xs text-gray-400 text-center">
                    Press <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">?</kbd> anytime to show this panel
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default AccessibilityHelper;
