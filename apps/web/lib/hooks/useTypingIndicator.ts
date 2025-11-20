import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

interface TypingUser {
  user_id: string;
  user_name: string;
  started_at: string;
}

interface UseTypingIndicatorOptions {
  conversationId: string;
  currentUserId: string;
  currentUserName: string;
}

export function useTypingIndicator({
  conversationId,
  currentUserId,
  currentUserName,
}: UseTypingIndicatorOptions) {
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Start typing indicator
  const startTyping = useCallback(async () => {
    try {
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Upsert typing indicator
      const { error } = await supabase
        .from('typing_indicators')
        .upsert({
          conversation_id: conversationId,
          user_id: currentUserId,
          started_at: new Date().toISOString(),
        });

      if (error) throw error;

      // Auto-stop typing after 3 seconds
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping();
      }, 3000);
    } catch (err) {
      console.error('Error starting typing indicator:', err);
    }
  }, [conversationId, currentUserId]);

  // Stop typing indicator
  const stopTyping = useCallback(async () => {
    try {
      // Clear timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }

      // Delete typing indicator
      const { error } = await supabase
        .from('typing_indicators')
        .delete()
        .eq('conversation_id', conversationId)
        .eq('user_id', currentUserId);

      if (error) throw error;
    } catch (err) {
      console.error('Error stopping typing indicator:', err);
    }
  }, [conversationId, currentUserId]);

  // Fetch current typing users
  const fetchTypingUsers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('typing_indicators')
        .select('*')
        .eq('conversation_id', conversationId)
        .neq('user_id', currentUserId);

      if (error) throw error;

      // Filter out stale indicators (older than 5 seconds)
      const now = new Date().getTime();
      const activeTyping = (data || []).filter((indicator) => {
        const startedAt = new Date(indicator.started_at).getTime();
        return now - startedAt < 5000;
      });

      setTypingUsers(activeTyping);
    } catch (err) {
      console.error('Error fetching typing users:', err);
    }
  }, [conversationId, currentUserId]);

  // Set up real-time subscription for typing indicators
  useEffect(() => {
    if (!conversationId) return;

    // Fetch initial typing users
    fetchTypingUsers();

    // Create channel for typing indicators
    const typingChannel = supabase
      .channel(`typing:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'typing_indicators',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newTyping = payload.new as TypingUser;
          
          // Don't show current user's typing
          if (newTyping.user_id === currentUserId) return;

          setTypingUsers((prev) => {
            // Remove existing entry for this user
            const filtered = prev.filter((u) => u.user_id !== newTyping.user_id);
            return [...filtered, newTyping];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'typing_indicators',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const updatedTyping = payload.new as TypingUser;
          
          // Don't show current user's typing
          if (updatedTyping.user_id === currentUserId) return;

          setTypingUsers((prev) =>
            prev.map((u) => (u.user_id === updatedTyping.user_id ? updatedTyping : u))
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'typing_indicators',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const deletedTyping = payload.old as TypingUser;
          
          setTypingUsers((prev) =>
            prev.filter((u) => u.user_id !== deletedTyping.user_id)
          );
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Subscribed to typing indicators:', conversationId);
        }
      });

    setChannel(typingChannel);

    // Cleanup on unmount
    return () => {
      console.log('🧹 Cleaning up typing subscription:', conversationId);
      stopTyping();
      typingChannel.unsubscribe();
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [conversationId, currentUserId, fetchTypingUsers, stopTyping]);

  // Clean up stale typing indicators periodically
  useEffect(() => {
    const cleanupInterval = setInterval(() => {
      setTypingUsers((prev) => {
        const now = new Date().getTime();
        return prev.filter((user) => {
          const startedAt = new Date(user.started_at).getTime();
          return now - startedAt < 5000;
        });
      });
    }, 2000);

    return () => clearInterval(cleanupInterval);
  }, []);

  return {
    typingUsers,
    startTyping,
    stopTyping,
    isConnected: channel?.state === 'joined',
  };
}
