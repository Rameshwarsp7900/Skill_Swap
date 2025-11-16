import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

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

interface MessagesState {
  // State
  conversations: Conversation[];
  messages: Record<string, Message[]>; // conversationId -> messages
  selectedConversation: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (userId: string, updates: Partial<Conversation>) => void;
  
  setMessages: (conversationId: string, messages: Message[]) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void;
  removeMessage: (conversationId: string, messageId: string) => void;
  
  setSelectedConversation: (userId: string | null) => void;
  
  markMessageAsRead: (conversationId: string, messageId: string) => void;
  markConversationAsRead: (conversationId: string) => void;
  
  updateUserOnlineStatus: (userId: string, isOnline: boolean, lastSeen?: Date) => void;
  
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Getters
  getConversation: (userId: string) => Conversation | undefined;
  getMessages: (conversationId: string) => Message[];
  getTotalUnreadCount: () => number;
  getUnreadCount: (conversationId: string) => number;
}

export const useMessagesStore = create<MessagesState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    conversations: [],
    messages: {},
    selectedConversation: null,
    isLoading: false,
    error: null,

    // Actions
    setConversations: (conversations) => set({ conversations }),
    
    addConversation: (conversation) => set((state) => ({
      conversations: [conversation, ...state.conversations.filter(c => c.userId !== conversation.userId)],
    })),
    
    updateConversation: (userId, updates) => set((state) => ({
      conversations: state.conversations.map(conv =>
        conv.userId === userId ? { ...conv, ...updates } : conv
      ),
    })),
    
    setMessages: (conversationId, messages) => set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: messages,
      },
    })),
    
    addMessage: (conversationId, message) => set((state) => {
      const existingMessages = state.messages[conversationId] || [];
      const messageExists = existingMessages.some(m => m.id === message.id);
      
      if (messageExists) {
        return state; // Don't add duplicate messages
      }
      
      const updatedMessages = [...existingMessages, message].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      
      // Update conversation's last message and unread count
      const updatedConversations = state.conversations.map(conv => {
        if (conv.userId === conversationId) {
          const isIncoming = message.senderId === conversationId;
          return {
            ...conv,
            lastMessage: message,
            unreadCount: isIncoming ? conv.unreadCount + 1 : conv.unreadCount,
          };
        }
        return conv;
      });
      
      return {
        messages: {
          ...state.messages,
          [conversationId]: updatedMessages,
        },
        conversations: updatedConversations,
      };
    }),
    
    updateMessage: (conversationId, messageId, updates) => set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map(msg =>
          msg.id === messageId ? { ...msg, ...updates } : msg
        ),
      },
    })),
    
    removeMessage: (conversationId, messageId) => set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).filter(msg => msg.id !== messageId),
      },
    })),
    
    setSelectedConversation: (userId) => set({ selectedConversation: userId }),
    
    markMessageAsRead: (conversationId, messageId) => set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map(msg =>
          msg.id === messageId ? { ...msg, readAt: new Date() } : msg
        ),
      },
    })),
    
    markConversationAsRead: (conversationId) => set((state) => {
      const messages = state.messages[conversationId] || [];
      const updatedMessages = messages.map(msg =>
        msg.senderId === conversationId && !msg.readAt
          ? { ...msg, readAt: new Date() }
          : msg
      );
      
      const updatedConversations = state.conversations.map(conv =>
        conv.userId === conversationId
          ? { ...conv, unreadCount: 0 }
          : conv
      );
      
      return {
        messages: {
          ...state.messages,
          [conversationId]: updatedMessages,
        },
        conversations: updatedConversations,
      };
    }),
    
    updateUserOnlineStatus: (userId, isOnline, lastSeen) => set((state) => ({
      conversations: state.conversations.map(conv =>
        conv.userId === userId
          ? {
              ...conv,
              user: {
                ...conv.user,
                isOnline,
                ...(lastSeen && { lastSeen }),
              },
            }
          : conv
      ),
    })),
    
    setLoading: (loading) => set({ isLoading: loading }),
    setError: (error) => set({ error }),
    
    // Getters
    getConversation: (userId) => {
      return get().conversations.find(conv => conv.userId === userId);
    },
    
    getMessages: (conversationId) => {
      return get().messages[conversationId] || [];
    },
    
    getTotalUnreadCount: () => {
      return get().conversations.reduce((total, conv) => total + conv.unreadCount, 0);
    },
    
    getUnreadCount: (conversationId) => {
      const conversation = get().conversations.find(conv => conv.userId === conversationId);
      return conversation?.unreadCount || 0;
    },
  }))
);

// Selectors for better performance
export const useConversations = () => useMessagesStore((state) => state.conversations);
export const useSelectedConversation = () => useMessagesStore((state) => state.selectedConversation);
export const useMessages = (conversationId: string) => 
  useMessagesStore((state) => state.messages[conversationId] || []);
export const useTotalUnreadCount = () => 
  useMessagesStore((state) => state.getTotalUnreadCount());
export const useMessagesLoading = () => useMessagesStore((state) => state.isLoading);
export const useMessagesError = () => useMessagesStore((state) => state.error);