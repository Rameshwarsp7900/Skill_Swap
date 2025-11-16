'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/lib/store/auth-store';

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

interface SocketEvents {
  // Message events
  new_message: (message: Message) => void;
  message_sent: (message: Message) => void;
  message_read: (data: { messageId: string; readAt: Date; readBy: string }) => void;
  message_deleted: (data: { messageId: string }) => void;
  
  // Conversation events
  conversation_read: (data: { userId: string; readAt: Date; messageCount: number }) => void;
  conversation_marked_read: (data: { otherUserId: string; messageCount: number }) => void;
  
  // Typing events
  user_typing: (data: { userId: string; fullName: string; conversationId: string }) => void;
  user_stop_typing: (data: { userId: string; conversationId: string }) => void;
  
  // Online status events
  user_online: (data: { userId: string; fullName: string }) => void;
  user_offline: (data: { userId: string; lastSeen: Date }) => void;
  online_status: (data: Array<{ userId: string; isOnline: boolean }>) => void;
  
  // Error events
  error: (data: { message: string }) => void;
}

export const useSocket = () => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [typingUsers, setTypingUsers] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    if (!token || !user) return;

    // Initialize socket connection
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:8080', {
      auth: {
        token,
      },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    // Connection events
    socket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    // Online status events
    socket.on('user_online', (data: { userId: string; fullName: string }) => {
      setOnlineUsers(prev => new Set([...prev, data.userId]));
    });

    socket.on('user_offline', (data: { userId: string; lastSeen: Date }) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(data.userId);
        return newSet;
      });
    });

    // Typing events
    socket.on('user_typing', (data: { userId: string; fullName: string; conversationId: string }) => {
      setTypingUsers(prev => new Map(prev.set(data.conversationId, data.fullName)));
    });

    socket.on('user_stop_typing', (data: { userId: string; conversationId: string }) => {
      setTypingUsers(prev => {
        const newMap = new Map(prev);
        newMap.delete(data.conversationId);
        return newMap;
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [token, user]);

  // Socket event handlers
  const on = <K extends keyof SocketEvents>(event: K, handler: SocketEvents[K]) => {
    if (socketRef.current) {
      socketRef.current.on(event, handler);
    }
  };

  const off = <K extends keyof SocketEvents>(event: K, handler?: SocketEvents[K]) => {
    if (socketRef.current) {
      if (handler) {
        socketRef.current.off(event, handler);
      } else {
        socketRef.current.off(event);
      }
    }
  };

  const emit = (event: string, data?: any) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(event, data);
    }
  };

  // Convenience methods
  const sendMessage = (receiverId: string, messageText: string, messageType: 'TEXT' | 'IMAGE' | 'FILE' = 'TEXT', sessionId?: string) => {
    emit('send_message', {
      receiverId,
      messageText,
      messageType,
      sessionId,
    });
  };

  const joinConversation = (otherUserId: string) => {
    emit('join_conversation', otherUserId);
  };

  const leaveConversation = (otherUserId: string) => {
    emit('leave_conversation', otherUserId);
  };

  const startTyping = (receiverId: string) => {
    emit('typing_start', { receiverId });
  };

  const stopTyping = (receiverId: string) => {
    emit('typing_stop', { receiverId });
  };

  const markMessageRead = (messageId: string) => {
    emit('mark_message_read', { messageId });
  };

  const markConversationRead = (otherUserId: string) => {
    emit('mark_conversation_read', { otherUserId });
  };

  const getOnlineStatus = (userIds: string[]) => {
    emit('get_online_status', userIds);
  };

  const isUserOnline = (userId: string) => {
    return onlineUsers.has(userId);
  };

  const getTypingUser = (conversationId: string) => {
    return typingUsers.get(conversationId);
  };

  return {
    socket: socketRef.current,
    isConnected,
    onlineUsers,
    typingUsers,
    
    // Event handlers
    on,
    off,
    emit,
    
    // Convenience methods
    sendMessage,
    joinConversation,
    leaveConversation,
    startTyping,
    stopTyping,
    markMessageRead,
    markConversationRead,
    getOnlineStatus,
    isUserOnline,
    getTypingUser,
  };
};

export type { Message, SocketEvents };