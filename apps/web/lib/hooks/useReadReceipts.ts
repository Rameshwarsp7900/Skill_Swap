import { useEffect, useCallback, useState } from 'react';
import { supabase } from '../supabase/client';

interface ReadReceiptEvent {
  messageId: string;
  readerId: string;
  timestamp: string;
}

interface UseReadReceiptsOptions {
  currentUserId: string;
  onMessageRead?: (event: ReadReceiptEvent) => void;
  onMessagesRead?: (readerId: string, count: number, timestamp: string) => void;
}

export function useReadReceipts({
  currentUserId,
  onMessageRead,
  onMessagesRead,
}: UseReadReceiptsOptions) {
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  // Mark messages as read
  const markAsRead = useCallback(
    async (conversationUserId: string) => {
      try {
        const { error } = await supabase
          .from('chat_messages')
          .update({ read_at: new Date().toISOString() })
          .eq('sender_id', conversationUserId)
          .eq('receiver_id', currentUserId)
          .is('read_at', null);

        if (error) throw error;

        // Update local unread count
        setUnreadCounts((prev) => ({
          ...prev,
          [conversationUserId]: 0,
        }));

        // Emit read event via Supabase realtime
        const channel = supabase.channel(`read-receipts:${conversationUserId}`);
        channel.send({
          type: 'broadcast',
          event: 'messages:read',
          payload: {
            readerId: currentUserId,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    },
    [currentUserId]
  );

  // Mark a specific message as read
  const markMessageAsRead = useCallback(
    async (messageId: string) => {
      try {
        const { data, error } = await supabase
          .from('chat_messages')
          .update({ read_at: new Date().toISOString() })
          .eq('id', messageId)
          .eq('receiver_id', currentUserId)
          .select()
          .single();

        if (error) throw error;

        // Emit read event
        if (data) {
          const channel = supabase.channel(`read-receipts:${data.sender_id}`);
          channel.send({
            type: 'broadcast',
            event: 'message:read',
            payload: {
              messageId: data.id,
              readerId: currentUserId,
              timestamp: data.read_at,
            },
          });
        }
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    },
    [currentUserId]
  );

  // Get unread count for a conversation
  const getUnreadCount = useCallback(
    async (conversationUserId: string): Promise<number> => {
      try {
        const { count, error } = await supabase
          .from('chat_messages')
          .select('*', { count: 'exact', head: true })
          .eq('sender_id', conversationUserId)
          .eq('receiver_id', currentUserId)
          .is('read_at', null);

        if (error) throw error;

        const unreadCount = count || 0;
        setUnreadCounts((prev) => ({
          ...prev,
          [conversationUserId]: unreadCount,
        }));

        return unreadCount;
      } catch (error) {
        console.error('Error getting unread count:', error);
        return 0;
      }
    },
    [currentUserId]
  );

  // Get total unread count
  const getTotalUnreadCount = useCallback(async (): Promise<number> => {
    try {
      const { count, error } = await supabase
        .from('chat_messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', currentUserId)
        .is('read_at', null);

      if (error) throw error;

      return count || 0;
    } catch (error) {
      console.error('Error getting total unread count:', error);
      return 0;
    }
  }, [currentUserId]);

  // Subscribe to read receipt events
  useEffect(() => {
    const channel = supabase.channel(`read-receipts:${currentUserId}`);

    channel
      .on('broadcast', { event: 'message:read' }, ({ payload }) => {
        onMessageRead?.(payload as ReadReceiptEvent);
      })
      .on('broadcast', { event: 'messages:read' }, ({ payload }) => {
        const { readerId, count, timestamp } = payload;
        onMessagesRead?.(readerId, count, timestamp);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [currentUserId, onMessageRead, onMessagesRead]);

  // Subscribe to message updates for read status
  useEffect(() => {
    const channel = supabase
      .channel('message-read-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_messages',
          filter: `sender_id=eq.${currentUserId}`,
        },
        (payload) => {
          const message = payload.new as any;
          if (message.read_at) {
            onMessageRead?.({
              messageId: message.id,
              readerId: message.receiver_id,
              timestamp: message.read_at,
            });
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [currentUserId, onMessageRead]);

  return {
    markAsRead,
    markMessageAsRead,
    getUnreadCount,
    getTotalUnreadCount,
    unreadCounts,
  };
}

export default useReadReceipts;
