import { useEffect, useState, useCallback } from 'react';
import { supabase, ChatMessage } from '../supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

interface UseSupabaseChatOptions {
  conversationId: string;
  currentUserId: string;
  onNewMessage?: (message: ChatMessage) => void;
  onMessageUpdate?: (message: ChatMessage) => void;
}

export function useSupabaseChat({
  conversationId,
  currentUserId,
  onNewMessage,
  onMessageUpdate,
}: UseSupabaseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);

  // Fetch initial messages
  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .is('deleted_at', null)
        .order('created_at', { ascending: true });

      if (fetchError) throw fetchError;

      setMessages(data || []);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching messages:', err);
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  // Send a new message
  const sendMessage = useCallback(
    async (messageText: string, receiverId: string, messageType: 'TEXT' | 'IMAGE' | 'FILE' = 'TEXT', mediaUrl?: string) => {
      try {
        const newMessage = {
          conversation_id: conversationId,
          sender_id: currentUserId,
          receiver_id: receiverId,
          message_text: messageText,
          message_type: messageType,
          media_url: mediaUrl || null,
        };

        const { data, error: sendError } = await supabase
          .from('chat_messages')
          .insert([newMessage])
          .select()
          .single();

        if (sendError) throw sendError;

        return data;
      } catch (err) {
        console.error('Error sending message:', err);
        throw err;
      }
    },
    [conversationId, currentUserId]
  );

  // Mark messages as read
  const markAsRead = useCallback(
    async (messageIds: string[]) => {
      try {
        const { error: updateError } = await supabase
          .from('chat_messages')
          .update({ read_at: new Date().toISOString() })
          .in('id', messageIds)
          .eq('receiver_id', currentUserId)
          .is('read_at', null);

        if (updateError) throw updateError;
      } catch (err) {
        console.error('Error marking messages as read:', err);
      }
    },
    [currentUserId]
  );

  // Set up real-time subscription
  useEffect(() => {
    if (!conversationId) return;

    // Fetch initial messages
    fetchMessages();

    // Create channel for this conversation
    const messageChannel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          
          // Add to messages list
          setMessages((prev) => [...prev, newMessage]);
          
          // Call callback if provided
          if (onNewMessage) {
            onNewMessage(newMessage);
          }

          // Auto-mark as read if it's for current user
          if (newMessage.receiver_id === currentUserId) {
            markAsRead([newMessage.id]);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const updatedMessage = payload.new as ChatMessage;
          
          // Update message in list
          setMessages((prev) =>
            prev.map((msg) => (msg.id === updatedMessage.id ? updatedMessage : msg))
          );
          
          // Call callback if provided
          if (onMessageUpdate) {
            onMessageUpdate(updatedMessage);
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Subscribed to conversation:', conversationId);
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Subscription error for conversation:', conversationId);
          setError(new Error('Failed to subscribe to real-time updates'));
        } else if (status === 'TIMED_OUT') {
          console.error('⏱️ Subscription timeout for conversation:', conversationId);
          setError(new Error('Subscription timed out'));
        }
      });

    setChannel(messageChannel);

    // Cleanup on unmount
    return () => {
      console.log('🧹 Cleaning up subscription for conversation:', conversationId);
      messageChannel.unsubscribe();
    };
  }, [conversationId, currentUserId, fetchMessages, onNewMessage, onMessageUpdate, markAsRead]);

  return {
    messages,
    loading,
    error,
    sendMessage,
    markAsRead,
    refetch: fetchMessages,
    isConnected: channel?.state === 'joined',
  };
}
