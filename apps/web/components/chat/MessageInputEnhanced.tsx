'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Smile, X, File, Image as ImageIcon, Loader2 } from 'lucide-react';

interface MessageInputEnhancedProps {
  onSendMessage: (message: string, file?: File) => void;
  onTyping?: (isTyping: boolean) => void;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  replyTo?: { id: string; content: string; sender: string } | null;
  onCancelReply?: () => void;
}

export const MessageInputEnhanced: React.FC<MessageInputEnhancedProps> = ({
  onSendMessage,
  onTyping,
  disabled = false,
  placeholder = 'Type a message...',
  maxLength = 5000,
  replyTo,
  onCancelReply,
}) => {
  const [message, setMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [message]);

  const handleTyping = (value: string) => {
    if (value.length > maxLength) return;
    
    setMessage(value);
    setCharCount(value.length);

    // Notify typing status
    if (!isTyping && value.trim()) {
      setIsTyping(true);
      onTyping?.(true);
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      onTyping?.(false);
    }, 2000);
  };

  const handleSendMessage = async () => {
    if ((!message.trim() && !selectedFile) || isSending) return;

    setIsSending(true);
    try {
      await onSendMessage(message, selectedFile || undefined);
      setMessage('');
      setSelectedFile(null);
      setFilePreview(null);
      setCharCount(0);
      setIsTyping(false);
      onTyping?.(false);
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-[#1a1d29] border-t border-white/10">
      {/* Reply Preview */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pt-3 border-b border-white/10"
          >
            <div className="bg-white/5 rounded-lg p-3 flex items-start gap-3">
              <div className="w-1 h-full bg-purple-500 rounded-full" />
              <div className="flex-1 min-w-0">
                <p className="text-purple-400 text-xs font-medium mb-1">
                  Replying to {replyTo.sender}
                </p>
                <p className="text-gray-300 text-sm truncate">{replyTo.content}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onCancelReply}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File Preview */}
      <AnimatePresence>
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="px-4 pt-3"
          >
            <div className="bg-[#252938] rounded-xl p-3 flex items-center gap-3 border border-white/10">
              {filePreview ? (
                <img
                  src={filePreview}
                  alt="Preview"
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <File className="w-6 h-6 text-purple-500" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm truncate font-medium">{selectedFile.name}</p>
                <p className="text-gray-400 text-xs">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRemoveFile}
                className="p-2 hover:bg-white/10 rounded-full transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4 text-gray-400" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className="p-4">
        <div className="flex items-end gap-3">
          {/* Attachment Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || isSending}
            className="p-3 hover:bg-white/10 rounded-full transition-colors disabled:opacity-50 flex-shrink-0"
            title="Attach file"
            aria-label="Attach file"
          >
            <Paperclip className="w-5 h-5 text-gray-400" />
          </motion.button>

          {/* Input Container */}
          <div className="flex-1 bg-[#252938] rounded-3xl px-5 py-3 flex items-end gap-3 border border-white/10 focus-within:border-purple-500/50 transition-all">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => handleTyping(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={placeholder}
              disabled={disabled || isSending}
              maxLength={maxLength}
              className="flex-1 bg-transparent text-white placeholder-gray-400 outline-none text-[15px] resize-none max-h-[120px] leading-relaxed"
              rows={1}
              style={{ minHeight: '24px' }}
              aria-label="Message input"
            />

            {/* Character Count */}
            {charCount > maxLength * 0.8 && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`text-xs flex-shrink-0 ${
                  charCount >= maxLength ? 'text-red-400' : 'text-gray-500'
                }`}
              >
                {charCount}/{maxLength}
              </motion.span>
            )}

            {/* Emoji Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              disabled={disabled || isSending}
              className="p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-50 flex-shrink-0"
              title="Add emoji"
              aria-label="Add emoji"
            >
              <Smile className="w-5 h-5 text-gray-400" />
            </motion.button>
          </div>

          {/* Send Button */}
          <motion.button
            whileHover={{ scale: disabled || isSending || (!message.trim() && !selectedFile) ? 1 : 1.05 }}
            whileTap={{ scale: disabled || isSending || (!message.trim() && !selectedFile) ? 1 : 0.95 }}
            onClick={handleSendMessage}
            disabled={disabled || isSending || (!message.trim() && !selectedFile)}
            className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-full p-4 shadow-lg hover:shadow-xl hover:shadow-purple-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            title="Send message"
            aria-label="Send message"
          >
            {isSending ? (
              <Loader2 className="w-5 h-5 text-white animate-spin" />
            ) : (
              <Send className="w-5 h-5 text-white" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx,.txt,.zip"
        disabled={disabled || isSending}
      />
    </div>
  );
};

export default MessageInputEnhanced;