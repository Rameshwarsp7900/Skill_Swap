import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { supabaseAdmin } from '../config/supabase';
import { AppError } from '../middleware/error-handler';
import { messageSchema } from '@skillswap/shared';
import { io } from '../index';
import prisma from '../utils/db';

const router = Router();

/**
 * Helper: Get or create conversation ID
 */
async function getOrCreateConversation(user1Id: string, user2Id: string): Promise<string> {
  const [minUserId, maxUserId] = [user1Id, user2Id].sort();

  // Check if conversation exists
  const { data: existing, error: fetchError } = await supabaseAdmin
    .from('conversations')
    .select('id')
    .eq('user1_id', minUserId)
    .eq('user2_id', maxUserId)
    .single();

  if (existing) {
    return existing.id;
  }

  // Create new conversation
  const { data: newConversation, error: createError } = await supabaseAdmin
    .from('conversations')
    .insert({
      user1_id: minUserId,
      user2_id: maxUserId,
      last_message_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (createError) throw createError;

  return newConversation.id;
}

/**
 * Get all conversations for the current user
 */
router.get('/conversations', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const currentUserId = req.userId!;

    // Get conversations from Supabase
    const { data: conversations, error } = await supabaseAdmin
      .from('conversations')
      .select('*')
      .or(`user1_id.eq.${currentUserId},user2_id.eq.${currentUserId}`)
      .order('last_message_at', { ascending: false });

    if (error) throw error;

    // Get details for each conversation
    const conversationsWithDetails = await Promise.all(
      (conversations || []).map(async (conv) => {
        // Determine the other user
        const otherUserId = conv.user1_id === currentUserId ? conv.user2_id : conv.user1_id;

        // Get user details from PostgreSQL
        const user = await prisma.user.findUnique({
          where: { id: otherUserId },
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
            lastActiveAt: true,
          },
        });

        // Get last message from Supabase
        const { data: lastMessage } = await supabaseAdmin
          .from('chat_messages')
          .select('*')
          .eq('conversation_id', conv.id)
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        // Get unread count
        const { count: unreadCount } = await supabaseAdmin
          .from('chat_messages')
          .select('*', { count: 'exact', head: true })
          .eq('conversation_id', conv.id)
          .eq('receiver_id', currentUserId)
          .is('read_at', null)
          .is('deleted_at', null);

        // Get online status from Supabase presence
        const { data: presence } = await supabaseAdmin
          .from('user_presence')
          .select('status')
          .eq('user_id', otherUserId)
          .single();

        return {
          conversationId: conv.id,
          userId: otherUserId,
          user: {
            ...user,
            isOnline: presence?.status === 'online',
          },
          lastMessage,
          unreadCount: unreadCount || 0,
          lastMessageAt: conv.last_message_at,
        };
      })
    );

    res.json({ success: true, data: conversationsWithDetails });
  } catch (error) {
    next(error);
  }
});

/**
 * Get messages for a specific conversation
 */
router.get('/conversations/:userId/messages', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const currentUserId = req.userId!;
    const otherUserId = req.params.userId;
    const { page = 1, limit = 50 } = req.query;

    // Get or create conversation
    const conversationId = await getOrCreateConversation(currentUserId, otherUserId);

    // Fetch messages from Supabase
    const { data: messages, error } = await supabaseAdmin
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .range(
        (Number(page) - 1) * Number(limit),
        Number(page) * Number(limit) - 1
      );

    if (error) throw error;

    // Get sender details from PostgreSQL for each message
    const messagesWithSender = await Promise.all(
      (messages || []).map(async (msg) => {
        const sender = await prisma.user.findUnique({
          where: { id: msg.sender_id },
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        });

        return {
          ...msg,
          sender,
        };
      })
    );

    // Mark messages as read
    await supabaseAdmin
      .from('chat_messages')
      .update({ read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .eq('receiver_id', currentUserId)
      .is('read_at', null);

    // Emit read receipt
    io.to(`user:${otherUserId}`).emit('conversation_read', {
      readerId: currentUserId,
      conversationId,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      data: messagesWithSender.reverse(), // Oldest first
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Send a new message
 */
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validation = messageSchema.safeParse(req.body);
    if (!validation.success) {
      throw new AppError(validation.error.errors[0].message, 400);
    }

    const { receiverId, messageText, messageType = 'TEXT', mediaUrl } = validation.data;
    const senderId = req.userId!;

    // Check if receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      throw new AppError('Receiver not found', 404);
    }

    // Get or create conversation
    const conversationId = await getOrCreateConversation(senderId, receiverId);

    // Insert message into Supabase
    const { data: message, error } = await supabaseAdmin
      .from('chat_messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        receiver_id: receiverId,
        message_text: messageText,
        message_type: messageType,
        media_url: mediaUrl || null,
      })
      .select()
      .single();

    if (error) throw error;

    // Get sender details
    const sender = await prisma.user.findUnique({
      where: { id: senderId },
      select: {
        id: true,
        fullName: true,
        profileImageUrl: true,
      },
    });

    const messageWithSender = {
      ...message,
      sender,
      receiver: {
        id: receiver.id,
        fullName: receiver.fullName,
        profileImageUrl: receiver.profileImageUrl,
      },
    };

    // Emit real-time message via Socket.io
    io.to(`user:${receiverId}`).emit('new_message', messageWithSender);

    // Create notification for receiver
    await prisma.notification.create({
      data: {
        userId: receiverId,
        notificationType: 'new_message',
        title: 'New Message',
        body: `${sender?.fullName} sent you a message`,
        data: {
          messageId: message.id,
          senderId: message.sender_id,
          conversationId: message.conversation_id,
        },
      },
    });

    res.status(201).json({ success: true, data: messageWithSender });
  } catch (error) {
    next(error);
  }
});

/**
 * Mark all messages in a conversation as read
 */
router.put('/conversations/:userId/mark-read', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const currentUserId = req.userId!;
    const otherUserId = req.params.userId;

    // Get conversation
    const conversationId = await getOrCreateConversation(currentUserId, otherUserId);

    // Update all unread messages
    const { data, error } = await supabaseAdmin
      .from('chat_messages')
      .update({ read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .eq('receiver_id', currentUserId)
      .is('read_at', null)
      .select();

    if (error) throw error;

    const count = data?.length || 0;

    // Emit real-time notification to sender
    io.to(`user:${otherUserId}`).emit('messages_read', {
      readerId: currentUserId,
      count,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      message: `Marked ${count} messages as read`,
      data: { count, readAt: new Date() },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get unread message count
 */
router.get('/unread-count', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { count, error } = await supabaseAdmin
      .from('chat_messages')
      .select('*', { count: 'exact', head: true })
      .eq('receiver_id', req.userId)
      .is('read_at', null)
      .is('deleted_at', null);

    if (error) throw error;

    res.json({ success: true, data: { count: count || 0 } });
  } catch (error) {
    next(error);
  }
});

/**
 * Search messages
 */
router.get('/search', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { q, userId } = req.query;

    if (!q) {
      throw new AppError('Search query is required', 400);
    }

    // Build query
    let query = supabaseAdmin
      .from('chat_messages')
      .select('*')
      .or(`sender_id.eq.${req.userId},receiver_id.eq.${req.userId}`)
      .ilike('message_text', `%${q}%`)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(50);

    // Filter by specific user if provided
    if (userId) {
      query = query.or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);
    }

    const { data: messages, error } = await query;

    if (error) throw error;

    // Get user details for each message
    const messagesWithUsers = await Promise.all(
      (messages || []).map(async (msg) => {
        const [sender, receiver] = await Promise.all([
          prisma.user.findUnique({
            where: { id: msg.sender_id },
            select: { id: true, fullName: true, profileImageUrl: true },
          }),
          prisma.user.findUnique({
            where: { id: msg.receiver_id },
            select: { id: true, fullName: true, profileImageUrl: true },
          }),
        ]);

        return { ...msg, sender, receiver };
      })
    );

    res.json({ success: true, data: messagesWithUsers });
  } catch (error) {
    next(error);
  }
});

/**
 * Delete message (soft delete)
 */
router.delete('/:messageId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    // Get message
    const { data: message, error: fetchError } = await supabaseAdmin
      .from('chat_messages')
      .select('*')
      .eq('id', req.params.messageId)
      .single();

    if (fetchError || !message) {
      throw new AppError('Message not found', 404);
    }

    if (message.sender_id !== req.userId) {
      throw new AppError('You can only delete your own messages', 403);
    }

    // Soft delete
    const { error: deleteError } = await supabaseAdmin
      .from('chat_messages')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', req.params.messageId);

    if (deleteError) throw deleteError;

    // Emit message deletion via Socket.io
    io.to(`user:${message.receiver_id}`).emit('message_deleted', {
      messageId: message.id,
    });

    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * Get conversation by ID
 */
router.get('/conversations/:conversationId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { data: conversation, error } = await supabaseAdmin
      .from('conversations')
      .select('*')
      .eq('id', req.params.conversationId)
      .single();

    if (error || !conversation) {
      throw new AppError('Conversation not found', 404);
    }

    // Verify user is part of conversation
    if (conversation.user1_id !== req.userId && conversation.user2_id !== req.userId) {
      throw new AppError('Unauthorized', 403);
    }

    res.json({ success: true, data: conversation });
  } catch (error) {
    next(error);
  }
});

export default router;
