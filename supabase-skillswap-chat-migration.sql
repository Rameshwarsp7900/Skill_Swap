-- SkillSwap Direct Messaging System - Supabase Migration
-- This creates tables for 1-on-1 chat between users
-- Run this in your Supabase SQL Editor

-- ============================================
-- ENABLE EXTENSIONS
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CHAT MESSAGES TABLE (Direct Messages)
-- ============================================
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  receiver_id UUID NOT NULL,
  message_text TEXT,
  message_type TEXT DEFAULT 'TEXT' CHECK (message_type IN ('TEXT', 'IMAGE', 'FILE', 'SYSTEM')),
  media_url TEXT,
  file_name TEXT,
  file_size INTEGER,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- ============================================
-- MESSAGE REACTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.message_reactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  message_id UUID REFERENCES public.chat_messages(id) ON DELETE CASCADE NOT NULL,
  user_id UUID NOT NULL,
  emoji TEXT NOT NULL CHECK (LENGTH(emoji) <= 10),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(message_id, user_id, emoji)
);

-- ============================================
-- CONVERSATIONS TABLE (Metadata)
-- ============================================
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user1_id UUID NOT NULL,
  user2_id UUID NOT NULL,
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user1_id, user2_id),
  CHECK (user1_id < user2_id) -- Ensure consistent ordering
);

-- ============================================
-- TYPING INDICATORS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.typing_indicators (
  conversation_id UUID NOT NULL,
  user_id UUID NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (conversation_id, user_id)
);

-- ============================================
-- USER PRESENCE TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.user_presence (
  user_id UUID PRIMARY KEY,
  status TEXT DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'away')),
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Chat messages indexes
CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation_id 
  ON public.chat_messages(conversation_id);

CREATE INDEX IF NOT EXISTS idx_chat_messages_sender_id 
  ON public.chat_messages(sender_id);

CREATE INDEX IF NOT EXISTS idx_chat_messages_receiver_id 
  ON public.chat_messages(receiver_id);

CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at 
  ON public.chat_messages(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_chat_messages_read_status 
  ON public.chat_messages(receiver_id, sender_id, read_at) 
  WHERE read_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_chat_messages_deleted 
  ON public.chat_messages(deleted_at) 
  WHERE deleted_at IS NULL;

-- Conversations indexes
CREATE INDEX IF NOT EXISTS idx_conversations_user1 
  ON public.conversations(user1_id);

CREATE INDEX IF NOT EXISTS idx_conversations_user2 
  ON public.conversations(user2_id);

CREATE INDEX IF NOT EXISTS idx_conversations_last_message 
  ON public.conversations(last_message_at DESC);

-- Reactions indexes
CREATE INDEX IF NOT EXISTS idx_message_reactions_message_id 
  ON public.message_reactions(message_id);

CREATE INDEX IF NOT EXISTS idx_message_reactions_user_id 
  ON public.message_reactions(user_id);

-- Presence indexes
CREATE INDEX IF NOT EXISTS idx_user_presence_status 
  ON public.user_presence(status);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.typing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_presence ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES - CHAT MESSAGES
-- ============================================

-- Users can read messages where they are sender or receiver
DROP POLICY IF EXISTS "Users can read own messages" ON public.chat_messages;
CREATE POLICY "Users can read own messages"
  ON public.chat_messages FOR SELECT
  USING (
    deleted_at IS NULL AND
    (sender_id::text = auth.uid()::text OR receiver_id::text = auth.uid()::text)
  );

-- Users can send messages
DROP POLICY IF EXISTS "Users can send messages" ON public.chat_messages;
CREATE POLICY "Users can send messages"
  ON public.chat_messages FOR INSERT
  WITH CHECK (sender_id::text = auth.uid()::text);

-- Users can update their own sent messages (for read receipts)
DROP POLICY IF EXISTS "Users can update messages" ON public.chat_messages;
CREATE POLICY "Users can update messages"
  ON public.chat_messages FOR UPDATE
  USING (
    sender_id::text = auth.uid()::text OR 
    receiver_id::text = auth.uid()::text
  );

-- Users can soft delete their own messages
DROP POLICY IF EXISTS "Users can delete own messages" ON public.chat_messages;
CREATE POLICY "Users can delete own messages"
  ON public.chat_messages FOR DELETE
  USING (sender_id::text = auth.uid()::text);

-- ============================================
-- RLS POLICIES - MESSAGE REACTIONS
-- ============================================

-- Users can view reactions on messages they can see
DROP POLICY IF EXISTS "Users can view reactions" ON public.message_reactions;
CREATE POLICY "Users can view reactions"
  ON public.message_reactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_messages m
      WHERE m.id = message_reactions.message_id
      AND (m.sender_id::text = auth.uid()::text OR m.receiver_id::text = auth.uid()::text)
    )
  );

-- Users can add reactions
DROP POLICY IF EXISTS "Users can add reactions" ON public.message_reactions;
CREATE POLICY "Users can add reactions"
  ON public.message_reactions FOR INSERT
  WITH CHECK (user_id::text = auth.uid()::text);

-- Users can remove their own reactions
DROP POLICY IF EXISTS "Users can remove own reactions" ON public.message_reactions;
CREATE POLICY "Users can remove own reactions"
  ON public.message_reactions FOR DELETE
  USING (user_id::text = auth.uid()::text);

-- ============================================
-- RLS POLICIES - CONVERSATIONS
-- ============================================

-- Users can view their own conversations
DROP POLICY IF EXISTS "Users can view own conversations" ON public.conversations;
CREATE POLICY "Users can view own conversations"
  ON public.conversations FOR SELECT
  USING (
    user1_id::text = auth.uid()::text OR 
    user2_id::text = auth.uid()::text
  );

-- Users can create conversations
DROP POLICY IF EXISTS "Users can create conversations" ON public.conversations;
CREATE POLICY "Users can create conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (
    user1_id::text = auth.uid()::text OR 
    user2_id::text = auth.uid()::text
  );

-- Users can update their conversations
DROP POLICY IF EXISTS "Users can update conversations" ON public.conversations;
CREATE POLICY "Users can update conversations"
  ON public.conversations FOR UPDATE
  USING (
    user1_id::text = auth.uid()::text OR 
    user2_id::text = auth.uid()::text
  );

-- ============================================
-- RLS POLICIES - TYPING INDICATORS
-- ============================================

-- Users can view typing indicators in their conversations
DROP POLICY IF EXISTS "Users can view typing indicators" ON public.typing_indicators;
CREATE POLICY "Users can view typing indicators"
  ON public.typing_indicators FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = typing_indicators.conversation_id
      AND (c.user1_id::text = auth.uid()::text OR c.user2_id::text = auth.uid()::text)
    )
  );

-- Users can set their own typing indicator
DROP POLICY IF EXISTS "Users can set typing indicator" ON public.typing_indicators;
CREATE POLICY "Users can set typing indicator"
  ON public.typing_indicators FOR INSERT
  WITH CHECK (user_id::text = auth.uid()::text);

-- Users can update their own typing indicator
DROP POLICY IF EXISTS "Users can update typing indicator" ON public.typing_indicators;
CREATE POLICY "Users can update typing indicator"
  ON public.typing_indicators FOR UPDATE
  USING (user_id::text = auth.uid()::text);

-- Users can delete their own typing indicator
DROP POLICY IF EXISTS "Users can delete typing indicator" ON public.typing_indicators;
CREATE POLICY "Users can delete typing indicator"
  ON public.typing_indicators FOR DELETE
  USING (user_id::text = auth.uid()::text);

-- ============================================
-- RLS POLICIES - USER PRESENCE
-- ============================================

-- Everyone can view user presence
DROP POLICY IF EXISTS "Anyone can view presence" ON public.user_presence;
CREATE POLICY "Anyone can view presence"
  ON public.user_presence FOR SELECT
  USING (true);

-- Users can update their own presence
DROP POLICY IF EXISTS "Users can update own presence" ON public.user_presence;
CREATE POLICY "Users can update own presence"
  ON public.user_presence FOR INSERT
  WITH CHECK (user_id::text = auth.uid()::text);

DROP POLICY IF EXISTS "Users can update presence" ON public.user_presence;
CREATE POLICY "Users can update presence"
  ON public.user_presence FOR UPDATE
  USING (user_id::text = auth.uid()::text);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Get or create conversation between two users
CREATE OR REPLACE FUNCTION get_or_create_conversation(
  p_user1_id UUID,
  p_user2_id UUID
)
RETURNS UUID AS $$
DECLARE
  v_conversation_id UUID;
  v_min_user_id UUID;
  v_max_user_id UUID;
BEGIN
  -- Ensure consistent ordering
  IF p_user1_id < p_user2_id THEN
    v_min_user_id := p_user1_id;
    v_max_user_id := p_user2_id;
  ELSE
    v_min_user_id := p_user2_id;
    v_max_user_id := p_user1_id;
  END IF;

  -- Try to get existing conversation
  SELECT id INTO v_conversation_id
  FROM public.conversations
  WHERE user1_id = v_min_user_id AND user2_id = v_max_user_id;

  -- Create if doesn't exist
  IF v_conversation_id IS NULL THEN
    INSERT INTO public.conversations (user1_id, user2_id)
    VALUES (v_min_user_id, v_max_user_id)
    RETURNING id INTO v_conversation_id;
  END IF;

  RETURN v_conversation_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get unread message count for a user
CREATE OR REPLACE FUNCTION get_unread_count(p_user_id UUID)
RETURNS TABLE(sender_id UUID, unread_count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cm.sender_id,
    COUNT(*) as unread_count
  FROM public.chat_messages cm
  WHERE cm.receiver_id = p_user_id
    AND cm.read_at IS NULL
    AND cm.deleted_at IS NULL
  GROUP BY cm.sender_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Mark all messages in conversation as read
CREATE OR REPLACE FUNCTION mark_conversation_read(
  p_user_id UUID,
  p_other_user_id UUID
)
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE public.chat_messages
  SET read_at = NOW()
  WHERE receiver_id = p_user_id
    AND sender_id = p_other_user_id
    AND read_at IS NULL
    AND deleted_at IS NULL;
  
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Clean up old typing indicators (older than 5 seconds)
CREATE OR REPLACE FUNCTION cleanup_old_typing_indicators()
RETURNS void AS $$
BEGIN
  DELETE FROM public.typing_indicators
  WHERE started_at < NOW() - INTERVAL '5 seconds';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- TRIGGERS
-- ============================================

-- Update updated_at on chat_messages
DROP TRIGGER IF EXISTS update_chat_messages_updated_at ON public.chat_messages;
CREATE TRIGGER update_chat_messages_updated_at
  BEFORE UPDATE ON public.chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update last_message_at on conversations when new message
CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.conversations
  SET last_message_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_conversation_on_message ON public.chat_messages;
CREATE TRIGGER update_conversation_on_message
  AFTER INSERT ON public.chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_timestamp();

-- Update updated_at on user_presence
DROP TRIGGER IF EXISTS update_user_presence_updated_at ON public.user_presence;
CREATE TRIGGER update_user_presence_updated_at
  BEFORE UPDATE ON public.user_presence
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- REALTIME SETUP
-- ============================================

-- Enable realtime for tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.typing_indicators;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_presence;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Uncomment to insert sample data
/*
-- Insert sample user presence
INSERT INTO public.user_presence (user_id, status) VALUES
  ('00000000-0000-0000-0000-000000000001', 'online'),
  ('00000000-0000-0000-0000-000000000002', 'offline')
ON CONFLICT (user_id) DO NOTHING;
*/

-- ============================================
-- COMPLETE!
-- ============================================
-- SkillSwap chat schema setup complete!
-- 
-- Next steps:
-- 1. Enable Realtime in Supabase Dashboard → Database → Replication
-- 2. Create Storage bucket 'chat-attachments' in Storage section
-- 3. Test connection with test-supabase-connection.js
