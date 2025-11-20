import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

interface UserPresence {
  user_id: string;
  status: 'online' | 'offline' | 'away';
  last_seen: string;
  updated_at: string;
}

interface UseUserPresenceOptions {
  currentUserId: string;
  userIds?: string[]; // Optional: specific users to track
}

export function useUserPresence({ currentUserId, userIds }: UseUserPresenceOptions) {
  const [presenceMap, setPresenceMap] = useState<Record<string, UserPresence>>({});
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  // Update current user's presence
  const updatePresence = useCallback(
    async (status: 'online' | 'offline' | 'away') => {
      try {
        const { error } = await supabase
          .from('user_presence')
          .upsert({
            user_id: currentUserId,
            status,
            last_seen: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });

        if (error) throw error;
      } catch (err) {
        console.error('Error updating presence:', err);
      }
    },
    [currentUserId]
  );

  // Set user online
  const setOnline = useCallback(() => {
    setIsOnline(true);
    updatePresence('online');
  }, [updatePresence]);

  // Set user offline
  const setOffline = useCallback(() => {
    setIsOnline(false);
    updatePresence('offline');
  }, [updatePresence]);

  // Set user away
  const setAway = useCallback(() => {
    updatePresence('away');
  }, [updatePresence]);

  // Fetch presence for specific users
  const fetchPresence = useCallback(async () => {
    try {
      let query = supabase.from('user_presence').select('*');

      // If specific user IDs provided, filter by them
      if (userIds && userIds.length > 0) {
        query = query.in('user_id', userIds);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Convert array to map for easy lookup
      const presenceData = (data || []).reduce((acc, presence) => {
        acc[presence.user_id] = presence;
        return acc;
      }, {} as Record<string, UserPresence>);

      setPresenceMap(presenceData);
    } catch (err) {
      console.error('Error fetching presence:', err);
    }
  }, [userIds]);

  // Get presence status for a specific user
  const getUserStatus = useCallback(
    (userId: string): 'online' | 'offline' | 'away' => {
      return presenceMap[userId]?.status || 'offline';
    },
    [presenceMap]
  );

  // Check if user is online
  const isUserOnline = useCallback(
    (userId: string): boolean => {
      return presenceMap[userId]?.status === 'online';
    },
    [presenceMap]
  );

  // Set up real-time subscription for presence updates
  useEffect(() => {
    // Fetch initial presence
    fetchPresence();

    // Set current user online
    setOnline();

    // Create channel for presence updates
    const presenceChannel = supabase
      .channel('user_presence_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'user_presence',
        },
        (payload) => {
          const newPresence = payload.new as UserPresence;
          setPresenceMap((prev) => ({
            ...prev,
            [newPresence.user_id]: newPresence,
          }));
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'user_presence',
        },
        (payload) => {
          const updatedPresence = payload.new as UserPresence;
          setPresenceMap((prev) => ({
            ...prev,
            [updatedPresence.user_id]: updatedPresence,
          }));
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Subscribed to user presence updates');
        }
      });

    setChannel(presenceChannel);

    // Heartbeat: Update presence every 30 seconds
    const heartbeatInterval = setInterval(() => {
      if (isOnline) {
        updatePresence('online');
      }
    }, 30000);

    // Handle page visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setAway();
      } else {
        setOnline();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Handle beforeunload (user closing tab/window)
    const handleBeforeUnload = () => {
      // Use sendBeacon for reliable offline status
      const data = JSON.stringify({
        user_id: currentUserId,
        status: 'offline',
        last_seen: new Date().toISOString(),
      });
      
      navigator.sendBeacon('/api/presence/offline', data);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup on unmount
    return () => {
      console.log('🧹 Cleaning up presence subscription');
      setOffline();
      presenceChannel.unsubscribe();
      clearInterval(heartbeatInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [currentUserId, fetchPresence, setOnline, setOffline, setAway, updatePresence, isOnline]);

  return {
    presenceMap,
    getUserStatus,
    isUserOnline,
    setOnline,
    setOffline,
    setAway,
    refetch: fetchPresence,
    isConnected: channel?.state === 'joined',
  };
}
