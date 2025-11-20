'use client'

import { useState, useEffect } from 'react'
import { useAuth } from './AuthProvider'
import { supabase, Channel, Message } from '@/lib/supabase'
import ChannelList from './ChannelList'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import ChatHeader from './ChatHeader'
import UserList from './UserList'
import { Button } from '@/components/ui/button'
import { LogOut, Settings, Plus } from 'lucide-react'

export default function ChatContainer() {
  const { user, signOut } = useAuth()
  const [channels, setChannels] = useState<Channel[]>([])
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)

  // Load channels
  useEffect(() => {
    if (!user) return

    const loadChannels = async () => {
      const { data, error } = await supabase
        .from('channels')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error loading channels:', error)
      } else {
        setChannels(data || [])
        if (data && data.length > 0 && !activeChannel) {
          setActiveChannel(data[0])
        }
      }
      setLoading(false)
    }

    loadChannels()
  }, [user, activeChannel])

  // Load messages for active channel
  useEffect(() => {
    if (!activeChannel) return

    const loadMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          profiles:user_id (
            id,
            username,
            full_name,
            avatar_url
          )
        `)
        .eq('channel_id', activeChannel.id)
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error loading messages:', error)
      } else {
        setMessages(data || [])
      }
    }

    loadMessages()

    // Subscribe to new messages
    const subscription = supabase
      .channel(`messages:${activeChannel.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `channel_id=eq.${activeChannel.id}`,
        },
        async (payload) => {
          // Fetch the complete message with profile data
          const { data, error } = await supabase
            .from('messages')
            .select(`
              *,
              profiles:user_id (
                id,
                username,
                full_name,
                avatar_url
              )
            `)
            .eq('id', payload.new.id)
            .single()

          if (!error && data) {
            setMessages((prev) => [...prev, data])
          }
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [activeChannel])

  const sendMessage = async (content: string, messageType: 'text' | 'image' | 'file' | 'meeting' = 'text', fileUrl?: string, metadata?: any) => {
    if (!activeChannel || !user) return

    const { error } = await supabase
      .from('messages')
      .insert({
        channel_id: activeChannel.id,
        user_id: user.id,
        content,
        message_type: messageType,
        file_url: fileUrl,
        metadata,
      })

    if (error) {
      console.error('Error sending message:', error)
    }
  }

  const createChannel = async (name: string, description?: string, isPrivate: boolean = false) => {
    if (!user) return

    const { data, error } = await supabase
      .from('channels')
      .insert({
        name,
        description,
        created_by: user.id,
        is_private: isPrivate,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating channel:', error)
    } else {
      setChannels((prev) => [...prev, data])
      setActiveChannel(data)
    }
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="h-screen flex bg-background">
      {/* Sidebar */}
      <div className="w-80 bg-surface border-r border-border flex flex-col">
        {/* User Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                {user?.user_metadata?.username?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-sm">{user?.user_metadata?.username || 'User'}</p>
                <p className="text-xs text-text-secondary">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button size="sm" variant="ghost" onClick={() => signOut()}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Channels */}
        <div className="flex-1 overflow-hidden">
          <ChannelList
            channels={channels}
            activeChannel={activeChannel}
            onChannelSelect={setActiveChannel}
            onCreateChannel={createChannel}
          />
        </div>

        {/* Online Users */}
        <div className="border-t border-border">
          <UserList />
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeChannel ? (
          <>
            <ChatHeader channel={activeChannel} />
            <MessageList messages={messages} currentUserId={user?.id} />
            <MessageInput onSendMessage={sendMessage} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-xl font-semibold mb-2">Welcome to SkillSwap Chat!</h3>
              <p className="text-text-secondary mb-4">Select a channel to start chatting</p>
              <Button onClick={() => createChannel('General', 'General discussion')}>
                <Plus className="w-4 h-4 mr-2" />
                Create First Channel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}