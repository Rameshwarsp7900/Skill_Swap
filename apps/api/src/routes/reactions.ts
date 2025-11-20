import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

// Toggle reaction (add or remove)
router.post('/messages/:messageId/react', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const messageId = req.params.messageId;
    const { emoji } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!emoji) {
      return res.status(400).json({ error: 'Emoji is required' });
    }

    // Call toggle function
    const { data, error } = await supabase.rpc('toggle_message_reaction', {
      p_message_id: messageId,
      p_user_id: userId,
      p_emoji: emoji,
    });

    if (error) {
      console.error('Toggle reaction error:', error);
      return res.status(500).json({ error: 'Failed to toggle reaction' });
    }

    const added = data as boolean;

    // Get updated reaction counts
    const { data: counts, error: countsError } = await supabase.rpc(
      'get_message_reaction_counts',
      { p_message_id: messageId }
    );

    if (countsError) {
      console.error('Get counts error:', countsError);
    }

    // Emit Socket.io event for real-time updates
    const io = req.app.get('io');
    if (io) {
      // Get message to find conversation participants
      const { data: message } = await supabase
        .from('chat_messages')
        .select('sender_id, receiver_id')
        .eq('id', messageId)
        .single();

      if (message) {
        // Notify both sender and receiver
        [message.sender_id, message.receiver_id].forEach((participantId) => {
          if (participantId !== userId) {
            io.to(participantId).emit('reaction:update', {
              messageId,
              userId,
              emoji,
              added,
              counts: counts || [],
            });
          }
        });
      }
    }

    res.json({
      success: true,
      added,
      counts: counts || [],
    });
  } catch (error) {
    console.error('React error:', error);
    res.status(500).json({ error: 'Failed to process reaction' });
  }
});

// Get reactions for a message
router.get('/messages/:messageId/reactions', authenticateToken, async (req, res) => {
  try {
    const messageId = req.params.messageId;

    const { data, error } = await supabase.rpc('get_message_reaction_counts', {
      p_message_id: messageId,
    });

    if (error) {
      console.error('Get reactions error:', error);
      return res.status(500).json({ error: 'Failed to get reactions' });
    }

    res.json({
      success: true,
      reactions: data || [],
    });
  } catch (error) {
    console.error('Get reactions error:', error);
    res.status(500).json({ error: 'Failed to get reactions' });
  }
});

// Get user's reactions for multiple messages
router.post('/messages/reactions/batch', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { messageIds } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return res.status(400).json({ error: 'Message IDs array is required' });
    }

    const { data, error } = await supabase
      .from('message_reactions')
      .select('message_id, emoji')
      .in('message_id', messageIds)
      .eq('user_id', userId);

    if (error) {
      console.error('Batch reactions error:', error);
      return res.status(500).json({ error: 'Failed to get reactions' });
    }

    // Group by message ID
    const reactionsByMessage = (data || []).reduce((acc, reaction) => {
      if (!acc[reaction.message_id]) {
        acc[reaction.message_id] = [];
      }
      acc[reaction.message_id].push(reaction.emoji);
      return acc;
    }, {} as Record<string, string[]>);

    res.json({
      success: true,
      reactions: reactionsByMessage,
    });
  } catch (error) {
    console.error('Batch reactions error:', error);
    res.status(500).json({ error: 'Failed to get reactions' });
  }
});

// Remove reaction
router.delete('/messages/:messageId/reactions/:emoji', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const messageId = req.params.messageId;
    const emoji = decodeURIComponent(req.params.emoji);

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { error } = await supabase
      .from('message_reactions')
      .delete()
      .eq('message_id', messageId)
      .eq('user_id', userId)
      .eq('emoji', emoji);

    if (error) {
      console.error('Delete reaction error:', error);
      return res.status(500).json({ error: 'Failed to delete reaction' });
    }

    // Get updated counts
    const { data: counts } = await supabase.rpc('get_message_reaction_counts', {
      p_message_id: messageId,
    });

    // Emit Socket.io event
    const io = req.app.get('io');
    if (io) {
      const { data: message } = await supabase
        .from('chat_messages')
        .select('sender_id, receiver_id')
        .eq('id', messageId)
        .single();

      if (message) {
        [message.sender_id, message.receiver_id].forEach((participantId) => {
          if (participantId !== userId) {
            io.to(participantId).emit('reaction:update', {
              messageId,
              userId,
              emoji,
              added: false,
              counts: counts || [],
            });
          }
        });
      }
    }

    res.json({
      success: true,
      counts: counts || [],
    });
  } catch (error) {
    console.error('Delete reaction error:', error);
    res.status(500).json({ error: 'Failed to delete reaction' });
  }
});

export default router;
