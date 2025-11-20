'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

export type PresenceState = 'online' | 'offline' | 'away';

interface UserPresence {
  userId: string;
  status: PresenceState;
  lastSeen: string;
}

interface UseOnlinePresenceReturn {
  presenceMap: Map<string, UserPresence>;
  updatePresence: (status: PresenceState) => void;
  isUserOnline: (userId: string) => boolean;
  getUserStatus: (userId: string) => PresenceState;
}

export function useOnlinePresence(currentUserId: string): UseOnlinePresenceReturn {
  const [presenceMap, setPresenceMap] = useState<Map<string, UserPresence>>(new Map());
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!currentUserId) return;

    // Create presence channel
    const presenceChannel = supabase.channel('online-users', {
      config: {
        presence: {
          key: currentUserId,
        },
      },
    });

    // Track presence state
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const newPresenceMap = new Map<string, UserPresence>();

        Object.keys(state).forEach((userId) => {
          const presences = state[userId];
          if (presences && presences.length > 0) {
            const presence = presences[0] as any;
            newPresenceMap.set(userId, {
              userId,
              status: presence.status || 'online',
              lastSeen: presence.lastSeen || new Date().toISOString(),
            });
          }
        });

        setPresenceMap(newPresenceMap);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        setPresenceMap((prev) => {
          const updated = new Map(prev);
          const presence = newPresences[0] as any;
          updated.set(key, {
            userId: key,
            status: presence.status || 'online',
            lastSeen: presence.lastSeen || new Date().toISOString(),
          });
          return updated;
        });
      })
      .on('presence', { event: 'leave' }, ({ key }) => {
        setPresenceMap((prev) => {
          const updated = new Map(prev);
          const user = updated.get(key);
          if (user) {
            updated.set(key, {
              ...user,
              status: 'offline',
              lastSeen: new Date().toISOString(),
            });
          }
          return updated;
        });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Track current user as online
          await presenceChannel.track({
            userId: currentUserId,
            status: 'online',
            lastSeen: new Date().toISOString(),
          });
        }
      });

    setChannel(presenceChannel);

    // Handle visibility change (away/online)
    const handleVisibilityChange = async () => {
      if (document.hidden) {
        await presenceChannel.track({
          userId: currentUserId,
          status: 'away',
          lastSeen: new Date().toISOString(),
        });
      } else {
        await presenceChannel.track({
          userId: currentUserId,
          status: 'online',
          lastSeen: new Date().toISOString(),
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Handle beforeunload (going offline)
    const handleBeforeUnload = async () => {
      await presenceChannel.untrack();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      presenceChannel.unsubscribe();
    };
  }, [currentUserId]);

  const updatePresence = async (status: PresenceState) => {
    if (channel) {
      await channel.track({
        userId: currentUserId,
        status,
        lastSeen: new Date().toISOString(),
      });
    }
  };

  const isUserOnline = (userId: string): boolean => {
    const presence = presenceMap.get(userId);
    return presence?.status === 'online';
  };

  const getUserStatus = (userId: string): PresenceState => {
    const presence = presenceMap.get(userId);
    return presence?.status || 'offline';
  };

  return {
    presenceMap,
    updatePresence,
    isUserOnline,
    getUserStatus,
  };
}
