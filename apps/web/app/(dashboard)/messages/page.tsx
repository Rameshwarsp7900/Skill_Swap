'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useMessagesStore } from '@/lib/store/messages-store';
import { useSocket } from '@/lib/hooks/use-socket';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import apiClient from '@/lib/api-client';
import {
  Search,
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  Info,
  Archive,
  Trash2,
  Flag,
  Circle,
  Check,
  CheckCheck,
  Image as ImageIcon,
  File,
  Download,
  X,
  Plus,
  MessageSquare,
  Users,
  Clock,
  Wifi,
  WifiOff
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  messageText: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE';
  mediaUrl?: string;
  readAt?: Date;
  createdAt: Date;
  sender: {
    id: string;
    fullName: string;
    profileImageUrl?: string;
  };
}

interface Conversation {
  userId: string;
  user: {
    id: string;
    fullName: string;
    profileImageUrl?: string;
    isOnline: boolean;
    lastSeen?: Date;
  };
  lastMessage?: Message;
  unreadCount: number;
}

export default function MessagesPage() {
  const user = useAuthStore((state) => state.user);
  const {
    conversations,
    messages: allMessages,
    selectedConversation,
    setSelectedConversation,
    addMessage,
    markConversationAsRead,
    updateUserOnlineStatus,
    setConversations,
    setMessages,
    getTotalUnreadCount,
  } = useMessagesStore();
  
  const {
    isConnected,
    sendMessage: socketSendMessage,
    joinConversation,
    leaveConversation,
    startTyping,
    stopTyping,
    markConversationRead,
    isUserOnline,
    getTypingUser,
    on,
    off,
  } = useSocket();

  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load conversations on mount
  useEffect(() => {
    const loadConversations = async () => {
      try {
        const response = await apiClient.get('/api/messages/conversations');
        if (response.data.success) {
          setConversations(response.data.data);
        }
      } catch (error) {
        console.error('Failed to load conversations:', error);
        // Fallback to sample data for demo
        const sampleConversations: Conversation[] = [
          {
            userId: '1',
            user: {
              id: '1',
              fullName: 'Emma Williams',
              profileImageUrl: undefined,
              isOnline: isUserOnline('1'),
            },
            lastMessage: {
              id: '1',
              senderId: '1',
              receiverId: user?.id || '',
              messageText: 'Great session today! Thanks for teaching me React hooks.',
              messageType: 'TEXT',
              createdAt: new Date(Date.now() - 1000 * 60 * 30),
              sender: {
                id: '1',
                fullName: 'Emma Williams',
              },
            },
            unreadCount: 0,
          },
          {
            userId: '2',
            user: {
              id: '2',
              fullName: 'Mike Chen',
              profileImageUrl: undefined,
              isOnline: isUserOnline('2'),
              lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 2),
            },
            lastMessage: {
              id: '2',
              senderId: user?.id || '',
              receiverId: '2',
              messageText: 'Looking forward to our guitar lesson tomorrow!',
              messageType: 'TEXT',
              createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
              sender: {
                id: user?.id || '',
                fullName: user?.fullName || '',
              },
            },
            unreadCount: 0,
          },
        ];
        setConversations(sampleConversations);
      }
    };

    if (user) {
      loadConversations();
    }
  }, [user, setConversations, isUserOnline]);

  // Load messages for selected conversation
  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedConversation) return;

      try {
        const response = await apiClient.get(`/api/messages/conversations/${selectedConversation}/messages`);
        if (response.data.success) {
          setMessages(selectedConversation, response.data.data);
        }
      } catch (error) {
        console.error('Failed to load messages:', error);
        // Fallback to sample data
        const sampleMessages: Message[] = [
          {
            id: '1',
            senderId: selectedConversation,
            receiverId: user?.id || '',
            messageText: 'Hi! I saw your profile and I\'m interested in learning web development.',
            messageType: 'TEXT',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
            readAt: new Date(Date.now() - 1000 * 60 * 60 * 23),
            sender: {
              id: selectedConversation,
              fullName: conversations.find(c => c.userId === selectedConversation)?.user.fullName || '',
            },
          },
          {
            id: '2',
            senderId: user?.id || '',
            receiverId: selectedConversation,
            messageText: 'Hello! I\'d be happy to help you learn. What\'s your current experience level?',
            messageType: 'TEXT',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 23),
            readAt: new Date(Date.now() - 1000 * 60 * 60 * 22),
            sender: {
              id: user?.id || '',
              fullName: user?.fullName || '',
            },
          },
        ];
        setMessages(selectedConversation, sampleMessages);
      }
    };

    loadMessages();
  }, [selectedConversation, user, setMessages, conversations]);

  // Join/leave conversation rooms
  useEffect(() => {
    if (selectedConversation) {
      joinConversation(selectedConversation);
      markConversationRead(selectedConversation);
      
      return () => {
        leaveConversation(selectedConversation);
      };
    }
  }, [selectedConversation, joinConversation, leaveConversation, markConversationRead]);

  // Socket event listeners
  useEffect(() => {
    const handleNewMessage = (message: Message) => {
      const conversationId = message.senderId === user?.id ? message.receiverId : message.senderId;
      addMessage(conversationId, message);
    };

    const handleUserOnline = (data: { userId: string; fullName: string }) => {
      updateUserOnlineStatus(data.userId, true);
    };

    const handleUserOffline = (data: { userId: string; lastSeen: Date }) => {
      updateUserOnlineStatus(data.userId, false, data.lastSeen);
    };

    on('new_message', handleNewMessage);
    on('user_online', handleUserOnline);
    on('user_offline', handleUserOffline);

    return () => {
      off('new_message', handleNewMessage);
      off('user_online', handleUserOnline);
      off('user_offline', handleUserOffline);
    };
  }, [user, addMessage, updateUserOnlineStatus, on, off]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    // Send via Socket.io
    socketSendMessage(selectedConversation, newMessage.trim());
    setNewMessage('');
    
    // Stop typing indicator
    if (isTyping) {
      stopTyping(selectedConversation);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTyping = (value: string) => {
    setNewMessage(value);
    
    if (!selectedConversation) return;

    // Start typing indicator
    if (!isTyping && value.trim()) {
      setIsTyping(true);
      startTyping(selectedConversation);
    }

    // Reset typing timeout
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    // Stop typing after 2 seconds of inactivity
    const timeout = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        stopTyping(selectedConversation);
      }
    }, 2000);

    setTypingTimeout(timeout);
  };

  const filteredConversations = conversations.filter(conv =>
    conv.user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedUser = conversations.find(c => c.userId === selectedConversation)?.user;
  const totalUnread = getTotalUnreadCount();
  const messages = selectedConversation ? allMessages[selectedConversation] || [] : [];
  const typingUser = selectedConversation ? getTypingUser(selectedConversation) : null;

  return (
    <div className="h-screen bg-background flex">
      {/* Sidebar - Conversations List */}
      <div className="w-80 border-r border-border flex flex-col bg-surface">
        {/* Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-heading font-bold">Messages</h1>
            <Button size="sm" variant="ghost">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="w-12 h-12 text-text-secondary mx-auto mb-3 opacity-50" />
              <p className="text-text-secondary">No conversations found</p>
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {filteredConversations.map((conversation) => (
                <ConversationItem
                  key={conversation.userId}
                  conversation={conversation}
                  isSelected={selectedConversation === conversation.userId}
                  onClick={() => setSelectedConversation(conversation.userId)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar
                    fallback={selectedUser?.fullName.charAt(0) || '?'}
                    size="md"
                  />
                  {selectedUser?.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-surface"></div>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold">{selectedUser?.fullName}</h2>
                    {isConnected ? (
                      <Wifi className="w-4 h-4 text-success" title="Connected" />
                    ) : (
                      <WifiOff className="w-4 h-4 text-error" title="Disconnected" />
                    )}
                  </div>
                  <p className="text-sm text-text-secondary">
                    {typingUser ? (
                      <span className="text-primary">Typing...</span>
                    ) : selectedUser?.isOnline ? (
                      <span className="text-success">Online</span>
                    ) : selectedUser?.lastSeen ? (
                      `Last seen ${formatDistanceToNow(selectedUser.lastSeen)} ago`
                    ) : (
                      'Offline'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost">
                  <Phone className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <Video className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <Info className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.senderId === user?.id}
                  showAvatar={
                    index === 0 ||
                    messages[index - 1].senderId !== message.senderId
                  }
                />
              ))}
              
              {/* Typing Indicator */}
              {typingUser && (
                <div className="flex items-center gap-3 animate-fade-in">
                  <Avatar
                    fallback={selectedUser?.fullName.charAt(0) || '?'}
                    size="sm"
                  />
                  <div className="bg-surface rounded-lg px-4 py-2 border border-border">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border bg-surface">
              <div className="flex items-end gap-3">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                
                <div className="flex-1 relative">
                  <textarea
                    value={newMessage}
                    onChange={(e) => handleTyping(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={isConnected ? "Type a message..." : "Connecting..."}
                    disabled={!isConnected}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none disabled:opacity-50"
                    rows={1}
                    style={{ minHeight: '44px', maxHeight: '120px' }}
                  />
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                >
                  <Smile className="w-4 h-4" />
                </Button>

                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || !isConnected}
                  className="px-4 py-3"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => {
                  // Handle file upload
                  console.log('File selected:', e.target.files?.[0]);
                }}
              />
            </div>
          </>
        ) : (
          /* No Conversation Selected */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-text-secondary mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">Select a conversation</h3>
              <p className="text-text-secondary mb-6">
                Choose a conversation from the sidebar to start messaging
              </p>
              {totalUnread > 0 && (
                <Badge variant="primary">
                  {totalUnread} unread message{totalUnread > 1 ? 's' : ''}
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ConversationItem({ 
  conversation, 
  isSelected, 
  onClick 
}: { 
  conversation: Conversation;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`p-3 rounded-lg cursor-pointer transition ${
        isSelected 
          ? 'bg-primary/10 border border-primary/20' 
          : 'hover:bg-background'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0">
          <Avatar
            fallback={conversation.user.fullName.charAt(0)}
            size="md"
          />
          {conversation.user.isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-success rounded-full border-2 border-surface"></div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold truncate">{conversation.user.fullName}</h3>
            {conversation.lastMessage && (
              <span className="text-xs text-text-secondary">
                {formatDistanceToNow(conversation.lastMessage.createdAt, { addSuffix: true })}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-text-secondary truncate">
              {conversation.lastMessage?.messageText || 'No messages yet'}
            </p>
            
            <div className="flex items-center gap-2">
              {conversation.lastMessage?.readAt && (
                <CheckCheck className="w-4 h-4 text-primary" />
              )}
              {conversation.unreadCount > 0 && (
                <Badge variant="primary" className="text-xs">
                  {conversation.unreadCount}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ 
  message, 
  isOwn, 
  showAvatar 
}: { 
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
}) {
  return (
    <div className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {showAvatar && !isOwn && (
        <Avatar
          fallback={message.sender.fullName.charAt(0)}
          size="sm"
          className="flex-shrink-0"
        />
      )}
      
      {!showAvatar && !isOwn && (
        <div className="w-8 flex-shrink-0" />
      )}

      <div className={`max-w-xs lg:max-w-md ${isOwn ? 'ml-auto' : 'mr-auto'}`}>
        <div
          className={`px-4 py-2 rounded-lg ${
            isOwn
              ? 'bg-primary text-white'
              : 'bg-surface border border-border'
          }`}
        >
          {message.messageType === 'TEXT' && (
            <p className="text-sm whitespace-pre-wrap">{message.messageText}</p>
          )}
          
          {message.messageType === 'IMAGE' && (
            <div>
              <img
                src={message.mediaUrl}
                alt="Shared image"
                className="rounded-lg max-w-full h-auto"
              />
              {message.messageText && (
                <p className="text-sm mt-2">{message.messageText}</p>
              )}
            </div>
          )}
          
          {message.messageType === 'FILE' && (
            <div className="flex items-center gap-2">
              <File className="w-4 h-4" />
              <span className="text-sm">{message.messageText}</span>
              <Button size="sm" variant="ghost">
                <Download className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>

        <div className={`flex items-center gap-1 mt-1 text-xs text-text-secondary ${
          isOwn ? 'justify-end' : 'justify-start'
        }`}>
          <span>{formatDistanceToNow(message.createdAt, { addSuffix: true })}</span>
          {isOwn && (
            <>
              {message.readAt ? (
                <CheckCheck className="w-3 h-3 text-primary" />
              ) : (
                <Check className="w-3 h-3" />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}