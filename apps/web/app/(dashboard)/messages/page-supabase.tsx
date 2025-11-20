'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useSupabaseChat } from '@/lib/hooks/useSupabaseChat';
import { useTypingIndicator } from '@/lib/hooks/useTypingIndicator';
import { useUserPresence } from '@/lib/hooks/useUserPresence';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  Info,
  Circle,
  CheckCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import MessageBubbleEnhanced from '@/components/chat/MessageBubbleEnhanced';
import TypingIndicatorEnhanced from '@/components/chat/TypingIndicatorEnhanced';
import UserListEnhanced from '@/components/chat/UserListEnhanced';
import MessageInputEnhanced from '@/components/chat/MessageInputEnhanced';

interface Conversation {
  conversationId: string;
  userId: string;
  user: {
    id: string;
    fullName: string;
    profileImageUrl?: string;
    isOnline: boolean;
  };
  lastMessage?: any;
  unreadCount: number;
  lastMessageAt: string;
}

export default function MessagesPageSupabase() {
  const user = useAuthStore((state) => state.user);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get conversation ID for selected user
  const conversationId = selectedUser
    ? [user?.id, selectedUser.id].sort().join('_')
    : '';

  // Supabase hooks
  const {
    messages,
    loading: messagesLoading,
    error: messagesError,
    sendMessage,
    markAsRead,
    isConnected: chatConnected,
  } = useSupabaseChat({
    conversationId: conversationId || '',
    currentUserId: user?.id || '',
    onNewMessage: (message) => {
      // Scroll to bottom on new message
      scrollToBottom();
      
      // Show toast if message is from other user
      if (message.sender_id !== user?.id) {
        toast.success('New message received');
      }
    },
    onMessageUpdate: (message) => {
      // Handle message updates (read receipts, etc.)
    },
  });

  const {
    typingUsers,
    startTyping,
    stopTyping,
    isConnected: typingConnected,
  } = useTypingIndicator({
    conversationId: conversationId || '',
    currentUserId: user?.id || '',
    currentUserName: user?.fullName || '',
  });

  const {
    getUserStatus,
    isUserOnline,
    setOnline,
    isConnected: presenceConnected,
  } = useUserPresence({
    currentUserId: user?.id || '',
  });

  // Fetch conversations
  useEffect(() => {
    if (!user?.id) return;

    const fetchConversations = async () => {
      try {
        const response = await fetch('/api/messages/conversations', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (!response.ok) throw new Error('Failed to fetch conversations');

        const data = await response.json();
        setConversations(data.data || []);
      } catch (error) {
        console.error('Error fetching conversations:', error);
        toast.error('Failed to load conversations');
      }
    };

    fetchConversations();
  }, [user?.id]);

  // Set user online on mount
  useEffect(() => {
    if (user?.id) {
      setOnline();
    }
  }, [user?.id, setOnline]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConversation(conv.conversationId);
    setSelectedUser(conv.user);
    
    // Mark as read
    if (conv.unreadCount > 0) {
      markAsRead(messages.filter(m => m.receiver_id === user?.id && !m.read_at).map(m => m.id));
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedUser) return;

    try {
      await sendMessage(messageInput, selectedUser.id);
      setMessageInput('');
      stopTyping();
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  const handleTyping = () => {
    if (messageInput.trim()) {
      startTyping();
    } else {
      stopTyping();
    }
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isConnected = chatConnected && typingConnected && presenceConnected;

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-bg-primary">
      {/* Sidebar - Conversations List */}
      <div className="w-80 bg-bg-secondary border-r border-white/10 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-heading font-semibold text-white">Messages</h1>
            <div className="flex items-center gap-2">
              {isConnected ? (
                <Wifi className="w-4 h-4 text-green-500" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-500" />
              )}
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-bg-tertiary border-white/10 text-white placeholder-gray-400"
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence>
            {filteredConversations.map((conv, index) => (
              <motion.div
                key={conv.conversationId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleSelectConversation(conv)}
                className={`p-4 cursor-pointer transition-colors border-b border-white/5 ${
                  selectedConversation === conv.conversationId
                    ? 'bg-white/10'
                    : 'hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Avatar with online indicator */}
                  <div className="relative">
                    <Avatar className="w-12 h-12">
                      {conv.user.profileImageUrl ? (
                        <img src={conv.user.profileImageUrl} alt={conv.user.fullName} />
                      ) : (
                        <div className="w-full h-full bg-accent-purple flex items-center justify-center text-white font-semibold">
                          {conv.user.fullName.charAt(0)}
                        </div>
                      )}
                    </Avatar>
                    {isUserOnline(conv.userId) && (
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-bg-secondary"
                      />
                    )}
                  </div>

                  {/* User info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-white truncate">
                        {conv.user.fullName}
                      </h3>
                      {conv.lastMessage && (
                        <span className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(conv.lastMessage.created_at), {
                            addSuffix: true,
                          })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-400 truncate">
                        {conv.lastMessage?.message_text || 'No messages yet'}
                      </p>
                      {conv.unreadCount > 0 && (
                        <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                          {conv.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredConversations.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <Search className="w-12 h-12 mb-2" />
              <p>No conversations found</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="h-16 bg-bg-secondary border-b border-white/10 flex items-center justify-between px-6">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  {selectedUser.profileImageUrl ? (
                    <img src={selectedUser.profileImageUrl} alt={selectedUser.fullName} />
                  ) : (
                    <div className="w-full h-full bg-accent-purple flex items-center justify-center text-white font-semibold">
                      {selectedUser.fullName.charAt(0)}
                    </div>
                  )}
                </Avatar>
                <div>
                  <h2 className="font-medium text-white">{selectedUser.fullName}</h2>
                  <p className="text-xs text-gray-400">
                    {isUserOnline(selectedUser.id) ? (
                      <span className="flex items-center gap-1">
                        <Circle className="w-2 h-2 fill-green-500 text-green-500" />
                        Online
                      </span>
                    ) : (
                      'Offline'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon">
                  <Phone className="w-5 h-5 text-gray-400" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Video className="w-5 h-5 text-gray-400" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Info className="w-5 h-5 text-gray-400" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messagesLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500" />
                </div>
              ) : (
                <>
                  <AnimatePresence>
                    {messages.map((message) => (
                      <MessageBubbleEnhanced
                        key={message.id}
                        message={{
                          id: message.id,
                          text: message.message_text,
                          sender: {
                            id: message.sender_id,
                            name: message.sender?.fullName || 'Unknown',
                            avatar: message.sender?.profileImageUrl,
                          },
                          timestamp: new Date(message.created_at),
                          isRead: !!message.read_at,
                          isSent: message.sender_id === user?.id,
                        }}
                        currentUserId={user?.id || ''}
                      />
                    ))}
                  </AnimatePresence>

                  {/* Typing Indicator */}
                  {typingUsers.length > 0 && (
                    <TypingIndicatorEnhanced
                      userName={typingUsers[0].user_name || selectedUser.fullName}
                    />
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Message Input */}
            <MessageInputEnhanced
              value={messageInput}
              onChange={(e) => {
                setMessageInput(e.target.value);
                handleTyping();
              }}
              onSend={handleSendMessage}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={`Message ${selectedUser.fullName}...`}
              disabled={!isConnected}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <Search className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-medium mb-2">Select a conversation</h3>
              <p>Choose a conversation from the list to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
