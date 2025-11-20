import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

// Database types
export interface Profile {
  id: string
  username: string
  full_name: string
  avatar_url?: string
  website?: string
  updated_at: string
}

export interface Channel {
  id: string
  name: string
  description?: string
  created_at: string
  created_by: string
  is_private: boolean
}

export interface Message {
  id: string
  channel_id: string
  user_id: string
  content: string
  message_type: 'text' | 'image' | 'file' | 'meeting'
  file_url?: string
  metadata?: any
  created_at: string
  profiles: Profile
}

export interface ChannelMember {
  channel_id: string
  user_id: string
  role: 'admin' | 'moderator' | 'member'
  joined_at: string
}