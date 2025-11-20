import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '../supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

interface TypingUser {
  userId: string;
  userName: string;
  timestamp: number;
}

interface UseSupabaseTypingOptions {
  conversationId: string;
  currentUserId: string;
  currentUserName: string;
  onTypingUpdate?: (typingUsers: TypingUser[]) => void;
}

const TYPING_TIMEOUT = 3000; // 3 seconds

export function useSupabaseTyping({
  conversationId,
  currentUserId,
  currentUserName,
  onTypingUpdate,
}: UseSupabaseTypingOptions) {
  const channelRef = useRef<RealtimeChannel | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const typingUsersRef = useRef<Map<string, TypingUser>>(new Map());

  // Emit typing event
  const emitTyping = useCallback(() => {
    if (!channelRef.current) return;

    // Send typing presence
    channelRef.current.track({
      user_id: currentUserId,
      user_name: currentUserName,
      typing: true,
      timestamp: Date.now(),
    });

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to clear typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      if (channelRef.current) {
        channelRef.current.track({
          user_id: currentUserId,
          user_name: currentUserName,
          typing: false,
          timestamp: Date.now(),
        });
      }
    }, TYPING_TIMEOUT);
  }, [conversationId, currentUserId, currentUserName]);

  // Clear typing indicator
  const clearTyping = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (channelRef.current) {
      channelRef.current.track({
        user_id: currentUserId,
        user_name: currentUserName,
        typing: false,
        timestamp: Date.now(),
      });
    }
  }, [currentUserId, currentUserName]);

  // Initialize typing channel
  useEffect(() => {
    const channel = supabase.channel(`typing:${conversationId}`, {
      config: {
        presence: {
          key: currentUserId,
        },
      },
    });

    // Subscribe to presence changes
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const typingUsers = new Map<string, TypingUser>();

        Object.entries(state).forEach(([userId, presences]: [string, any[]]) => {
          if (userId === currentUserId) return; // Don't show own typing

          const presence = presences[0];
          if (presence?.typing) {
            typingUsers.set(userId, {
              userId,
              userName: presence.user_name,
              timestamp: presence.timestamp,
            });
          }
        });

        // Clean up old typing indicators (older than TYPING_TIMEOUT)
        const now = Date.now();
        typingUsers.forEach((user, userId) => {
          if (now - user.timestamp > TYPING_TIMEOUT) {
            typingUsers.delete(userId);
          }
        });

        typingUsersRef.current = typingUsers;
        onTypingUpdate?.(Array.from(typingUsers.values()));
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      clearTyping();
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [conversationId, currentUserId, onTypingUpdate, clearTyping]);

  return {
    emitTyping,
    clearTyping,
  };
}

export default useSupabaseTyping;
