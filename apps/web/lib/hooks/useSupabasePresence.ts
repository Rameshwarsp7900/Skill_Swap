import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

export type PresenceStatus = 'online' | 'away' | 'offline';

interface UserPresence {
  userId: string;
  status: PresenceStatus;
  lastSeen: number;
}

interface UseSupabasePresenceOptions {
  currentUserId: string;
  onPresenceUpdate?: (presences: Map<string, UserPresence>) => void;
}

const AWAY_TIMEOUT = 5 * 60 * 1000; // 5 minutes
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'scroll', 'touchstart'];

export function useSupabasePresence({
  currentUserId,
  onPresenceUpdate,
}: UseSupabasePresenceOptions) {
  const [presences, setPresences] = useState<Map<string, UserPresence>>(new Map());
  const [myStatus, setMyStatus] = useState<PresenceStatus>('online');
  const channelRef = useRef<RealtimeChannel | null>(null);
  const awayTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  // Update user status
  const updateStatus = useCallback((status: PresenceStatus) => {
    if (!channelRef.current) return;

    setMyStatus(status);
    channelRef.current.track({
      user_id: currentUserId,
      status,
      last_seen: Date.now(),
    });
  }, [currentUserId]);

  // Handle user activity
  const handleActivity = useCallback(() => {
    lastActivityRef.current = Date.now();

    // If user was away, set back to online
    if (myStatus === 'away') {
      updateStatus('online');
    }

    // Reset away timeout
    if (awayTimeoutRef.current) {
      clearTimeout(awayTimeoutRef.current);
    }

    awayTimeoutRef.current = setTimeout(() => {
      updateStatus('away');
    }, AWAY_TIMEOUT);
  }, [myStatus, updateStatus]);

  // Get user presence status
  const getUserStatus = useCallback((userId: string): PresenceStatus => {
    return presences.get(userId)?.status || 'offline';
  }, [presences]);

  // Check if user is online
  const isUserOnline = useCallback((userId: string): boolean => {
    return getUserStatus(userId) === 'online';
  }, [getUserStatus]);

  // Get online users count
  const getOnlineCount = useCallback((): number => {
    return Array.from(presences.values()).filter(p => p.status === 'online').length;
  }, [presences]);

  // Initialize presence channel
  useEffect(() => {
    const channel = supabase.channel('global-presence', {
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
        const newPresences = new Map<string, UserPresence>();

        Object.entries(state).forEach(([userId, presenceArray]: [string, any[]]) => {
          const presence = presenceArray[0];
          if (presence) {
            newPresences.set(userId, {
              userId,
              status: presence.status || 'online',
              lastSeen: presence.last_seen || Date.now(),
            });
          }
        });

        setPresences(newPresences);
        onPresenceUpdate?.(newPresences);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key, leftPresences);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Track initial presence
          await channel.track({
            user_id: currentUserId,
            status: 'online',
            last_seen: Date.now(),
          });
        }
      });

    channelRef.current = channel;

    // Set up activity listeners
    ACTIVITY_EVENTS.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    // Initial away timeout
    awayTimeoutRef.current = setTimeout(() => {
      updateStatus('away');
    }, AWAY_TIMEOUT);

    // Handle page visibility
    const handleVisibilityChange = () => {
      if (document.hidden) {
        updateStatus('away');
      } else {
        updateStatus('online');
        handleActivity();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      // Set status to offline before leaving
      if (channelRef.current) {
        channelRef.current.track({
          user_id: currentUserId,
          status: 'offline',
          last_seen: Date.now(),
        });
        channelRef.current.unsubscribe();
      }

      // Clear timeouts
      if (awayTimeoutRef.current) {
        clearTimeout(awayTimeoutRef.current);
      }

      // Remove event listeners
      ACTIVITY_EVENTS.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      channelRef.current = null;
    };
  }, [currentUserId, handleActivity, updateStatus, onPresenceUpdate]);

  return {
    presences,
    myStatus,
    updateStatus,
    getUserStatus,
    isUserOnline,
    getOnlineCount,
  };
}

export default useSupabasePresence;
