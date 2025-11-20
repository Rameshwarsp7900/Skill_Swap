-- Create message_reactions table
CREATE TABLE IF NOT EXISTS message_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id UUID NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  emoji VARCHAR(10) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure one reaction per user per emoji per message
  UNIQUE(message_id, user_id, emoji)
);

-- Create indexes for better query performance
CREATE INDEX idx_message_reactions_message_id ON message_reactions(message_id);
CREATE INDEX idx_message_reactions_user_id ON message_reactions(user_id);
CREATE INDEX idx_message_reactions_created_at ON message_reactions(created_at);

-- Enable Row Level Security
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can view all reactions
CREATE POLICY "Users can view all reactions"
  ON message_reactions
  FOR SELECT
  USING (true);

-- Users can add reactions to any message
CREATE POLICY "Users can add reactions"
  ON message_reactions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own reactions
CREATE POLICY "Users can delete own reactions"
  ON message_reactions
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create function to get reaction counts for a message
CREATE OR REPLACE FUNCTION get_message_reaction_counts(p_message_id UUID)
RETURNS TABLE (
  emoji VARCHAR(10),
  count BIGINT,
  users UUID[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    mr.emoji,
    COUNT(*)::BIGINT as count,
    ARRAY_AGG(mr.user_id) as users
  FROM message_reactions mr
  WHERE mr.message_id = p_message_id
  GROUP BY mr.emoji
  ORDER BY count DESC;
END;
$$ LANGUAGE plpgsql;

-- Create function to toggle reaction
CREATE OR REPLACE FUNCTION toggle_message_reaction(
  p_message_id UUID,
  p_user_id UUID,
  p_emoji VARCHAR(10)
)
RETURNS BOOLEAN AS $$
DECLARE
  v_exists BOOLEAN;
BEGIN
  -- Check if reaction exists
  SELECT EXISTS(
    SELECT 1 FROM message_reactions
    WHERE message_id = p_message_id
      AND user_id = p_user_id
      AND emoji = p_emoji
  ) INTO v_exists;
  
  IF v_exists THEN
    -- Remove reaction
    DELETE FROM message_reactions
    WHERE message_id = p_message_id
      AND user_id = p_user_id
      AND emoji = p_emoji;
    RETURN FALSE;
  ELSE
    -- Add reaction
    INSERT INTO message_reactions (message_id, user_id, emoji)
    VALUES (p_message_id, p_user_id, p_emoji);
    RETURN TRUE;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT SELECT, INSERT, DELETE ON message_reactions TO authenticated;
GRANT EXECUTE ON FUNCTION get_message_reaction_counts TO authenticated;
GRANT EXECUTE ON FUNCTION toggle_message_reaction TO authenticated;
