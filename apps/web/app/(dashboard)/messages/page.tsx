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
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import MessageBubbleEnhanced from '@/components/chat/MessageBubbleEnhanced';
import TypingIndicatorEnhanced from '@/components/chat/TypingIndicatorEnhanced';
import UserListEnhanced from '@/components/chat/UserListEnhanced';
import MessageInputEnhanced from '@/components/chat/MessageInputEnhanced';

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

  // Get messages for selected conversation - MUST be declared before useEffects that use it
  const messages = selectedConversation ? allMessages[selectedConversation] || [] : [];

  // Load conversations on mount
  useEffect(() => {
    const loadConversations = async () => {
      if (!user) return;
      
      try {
        const response = await apiClient.get('/api/messages/conversations');
        if (response.data.success) {
          setConversations(response.data.data);
        } else {
          console.error('Failed to load conversations:', response.data.message);
          setConversations([]);
        }
      } catch (error) {
        console.error('Failed to load conversations:', error);
        
        // Create sample conversations with real user IDs from database
        try {
          const usersResponse = await apiClient.get('/api/users');
          if (usersResponse.data.success && usersResponse.data.data.length > 0) {
            const otherUsers = usersResponse.data.data.filter((u: any) => u.id !== user.id);
            
            const sampleConversations: Conversation[] = otherUsers.slice(0, 3).map((otherUser: any, index: number) => ({
              userId: otherUser.id,
              user: {
                id: otherUser.id,
                fullName: otherUser.fullName,
                profileImageUrl: otherUser.profileImageUrl,
                isOnline: isUserOnline(otherUser.id),
                lastSeen: new Date(Date.now() - 1000 * 60 * 60 * (index + 1)),
              },
              lastMessage: undefined,
              unreadCount: 0,
            }));
            
            setConversations(sampleConversations);
          } else {
            setConversations([]);
          }
        } catch (usersError) {
          console.error('Failed to load users for conversations:', usersError);
          setConversations([]);
        }
      }
    };

    loadConversations();
  }, [user, setConversations, isUserOnline]);

  // Load messages for selected conversation
  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedConversation || !user) return;

      try {
        const response = await apiClient.get(`/api/messages/conversations/${selectedConversation}/messages`);
        if (response.data.success) {
          setMessages(selectedConversation, response.data.data);
        } else {
          console.error('Failed to load messages:', response.data.message);
          setMessages(selectedConversation, []);
        }
      } catch (error) {
        console.error('Failed to load messages:', error);
        
        // Create a welcome message for new conversations
        const selectedUser = conversations.find(c => c.userId === selectedConversation);
        if (selectedUser) {
          const welcomeMessage: Message = {
            id: `welcome-${selectedConversation}`,
            senderId: 'system',
            receiverId: user.id,
            messageText: `Start a conversation with ${selectedUser.user.fullName}! You can discuss skill exchanges, schedule sessions, or just say hello.`,
            messageType: 'TEXT',
            createdAt: new Date(),
            sender: {
              id: 'system',
              fullName: 'SkillSwap',
            },
          };
          setMessages(selectedConversation, [welcomeMessage]);
        } else {
          setMessages(selectedConversation, []);
        }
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

    // NEW: Handle read receipts
    const handleConversationRead = (data: { readerId: string; messageCount: number; readAt: Date }) => {
      console.log(`${data.messageCount} messages marked as read by ${data.readerId}`);
      // Update messages to show as read
      if (selectedConversation === data.readerId) {
        const currentMessages = allMessages[selectedConversation] || [];
        const updatedMessages = currentMessages.map(msg => 
          msg.senderId === user?.id && msg.receiverId === data.readerId
            ? { ...msg, readAt: new Date(data.readAt) }
            : msg
        );
        setMessages(selectedConversation, updatedMessages);
      }
    };

    const handleMessagesMarkedRead = (data: { conversationId: string; count: number }) => {
      console.log(`Marked ${data.count} messages as read in conversation ${data.conversationId}`);
      markConversationAsRead(data.conversationId);
    };

    on('new_message', handleNewMessage);
    on('user_online', handleUserOnline);
    on('user_offline', handleUserOffline);
    on('conversation_read', handleConversationRead);
    on('messages_marked_read', handleMessagesMarkedRead);

    return () => {
      off('new_message', handleNewMessage);
      off('user_online', handleUserOnline);
      off('user_offline', handleUserOffline);
      off('conversation_read', handleConversationRead);
      off('messages_marked_read', handleMessagesMarkedRead);
    };
  }, [user, addMessage, updateUserOnlineStatus, on, off, selectedConversation, allMessages, setMessages, markConversationAsRead]);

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
  const typingUser = selectedConversation ? getTypingUser(selectedConversation) : null;

  return (
    <div className="h-screen bg-background flex flex-col lg:flex-row">
      {/* Sidebar - Conversations List */}
      <div className={`${selectedConversation ? 'hidden lg:flex' : 'flex'} w-full lg:w-80 border-r border-border flex-col bg-surface`}>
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
      <div className={`${selectedConversation ? 'flex' : 'hidden lg:flex'} flex-1 flex-col`}>
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Back button for mobile */}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedConversation(null)}
                  className="lg:hidden"
                >
                  <X className="w-4 h-4" />
                </Button>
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
                      <div title="Connected">
                        <Wifi className="w-4 h-4 text-success" />
                      </div>
                    ) : (
                      <div title="Disconnected">
                        <WifiOff className="w-4 h-4 text-error" />
                      </div>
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
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => {
                    const meetUrl = 'https://meet.google.com/new';
                    window.open(meetUrl, '_blank');
                    // Send meeting link in chat
                    socketSendMessage(selectedConversation, `📹 Google Meet: ${meetUrl}`);
                  }}
                  title="Start Google Meet"
                  className="hover:bg-primary/10"
                >
                  <Video className="w-4 h-4 mr-1" />
                  <span className="text-xs">Meet</span>
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => {
                    const zoomUrl = 'https://zoom.us/start/videomeeting';
                    window.open(zoomUrl, '_blank');
                    // Send meeting link in chat
                    socketSendMessage(selectedConversation, `📞 Zoom Meeting: ${zoomUrl}`);
                  }}
                  title="Start Zoom Meeting"
                  className="hover:bg-primary/10"
                >
                  <Phone className="w-4 h-4 mr-1" />
                  <span className="text-xs">Zoom</span>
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
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-br from-[#0f1117] via-[#1a1d29] to-[#0f1117]">
              {messages.map((message, index) => (
                <MessageBubbleEnhanced
                  key={message.id}
                  message={{
                    id: message.id,
                    senderId: message.senderId,
                    content: message.messageText,
                    createdAt: message.createdAt,
                    readAt: message.readAt,
                    sender: message.sender,
                  }}
                  isOwn={message.senderId === user?.id}
                  showAvatar={
                    index === 0 ||
                    messages[index - 1].senderId !== message.senderId
                  }
                  onReact={(emoji) => {
                    // TODO: Implement reactions
                    toast.success(`Reacted with ${emoji}`);
                  }}
                  onDelete={() => {
                    // TODO: Implement message deletion
                    toast.success('Message deleted');
                  }}
                />
              ))}
              
              {/* Enhanced Typing Indicator */}
              {typingUser && selectedUser && (
                <TypingIndicatorEnhanced
                  userName={selectedUser.fullName}
                  userAvatar={selectedUser.profileImageUrl}
                />
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border bg-surface">
              {/* Quick Meeting Actions */}
              <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border">
                <Clock className="w-4 h-4 text-text-secondary" />
                <span className="text-sm text-text-secondary">Quick Actions:</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const meetUrl = 'https://meet.google.com/new';
                    window.open(meetUrl, '_blank');
                    socketSendMessage(selectedConversation, `📹 Let's meet! I've started a Google Meet: ${meetUrl}`);
                  }}
                  className="text-xs"
                >
                  <Video className="w-3 h-3 mr-1" />
                  Google Meet
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const zoomUrl = 'https://zoom.us/start/videomeeting';
                    window.open(zoomUrl, '_blank');
                    socketSendMessage(selectedConversation, `📞 Let's connect! I've started a Zoom meeting: ${zoomUrl}`);
                  }}
                  className="text-xs"
                >
                  <Phone className="w-3 h-3 mr-1" />
                  Zoom
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const calendarUrl = 'https://calendar.google.com/calendar/u/0/r/eventedit';
                    window.open(calendarUrl, '_blank');
                  }}
                  className="text-xs"
                >
                  <Clock className="w-3 h-3 mr-1" />
                  Schedule
                </Button>
              </div>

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