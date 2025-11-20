'use client'

import { useEffect, useRef } from 'react'
import { Message } from '@/lib/supabase'
import { formatDistanceToNow } from 'date-fns'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Video, Phone, Calendar, Download, ExternalLink } from 'lucide-react'

interface MessageListProps {
  messages: Message[]
  currentUserId?: string
}

export default function MessageList({ messages, currentUserId }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const renderMessageContent = (message: Message) => {
    switch (message.message_type) {
      case 'text':
        return <p className="text-sm">{message.content}</p>

      case 'image':
        return (
          <div className="space-y-2">
            {message.file_url && (
              <img
                src={message.file_url}
                alt="Shared image"
                className="max-w-sm rounded-lg border"
              />
            )}
            {message.content && <p className="text-sm">{message.content}</p>}
          </div>
        )

      case 'file':
        return (
          <div className="flex items-center gap-2 p-3 bg-surface rounded-lg border">
            <Download className="w-4 h-4 text-text-secondary" />
            <div className="flex-1">
              <p className="text-sm font-medium">{message.content}</p>
              {message.file_url && (
                <Button
                  size="sm"
                  variant="link"
                  className="h-auto p-0 text-xs"
                  onClick={() => window.open(message.file_url, '_blank')}
                >
                  Download
                </Button>
              )}
            </div>
          </div>
        )

      case 'meeting':
        const meetingData = message.metadata || {}
        return (
          <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              {meetingData.type === 'zoom' ? (
                <Phone className="w-4 h-4 text-primary" />
              ) : (
                <Video className="w-4 h-4 text-primary" />
              )}
              <span className="font-medium text-sm">
                {meetingData.type === 'zoom' ? 'Zoom Meeting' : 'Google Meet'}
              </span>
            </div>
            <p className="text-sm mb-2">{message.content}</p>
            {meetingData.url && (
              <Button
                size="sm"
                onClick={() => window.open(meetingData.url, '_blank')}
                className="text-xs"
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                Join Meeting
              </Button>
            )}
          </div>
        )

      default:
        return <p className="text-sm">{message.content}</p>
    }
  }

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {}
    
    messages.forEach((message) => {
      const date = new Date(message.created_at).toDateString()
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(message)
    })
    
    return groups
  }

  const messageGroups = groupMessagesByDate(messages)

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {Object.entries(messageGroups).map(([date, dayMessages]) => (
        <div key={date}>
          {/* Date separator */}
          <div className="flex items-center justify-center my-4">
            <div className="bg-surface px-3 py-1 rounded-full border">
              <span className="text-xs text-text-secondary font-medium">
                {new Date(date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
          </div>

          {/* Messages for this date */}
          {dayMessages.map((message, index) => {
            const isOwn = message.user_id === currentUserId
            const showAvatar = index === 0 || dayMessages[index - 1].user_id !== message.user_id
            const profile = message.profiles

            return (
              <div
                key={message.id}
                className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {showAvatar ? (
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt={profile.username} />
                    ) : (
                      <div className="w-full h-full bg-primary flex items-center justify-center text-white text-sm font-semibold">
                        {profile?.username?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    )}
                  </Avatar>
                ) : (
                  <div className="w-8 flex-shrink-0" />
                )}

                <div className={`flex-1 max-w-lg ${isOwn ? 'text-right' : 'text-left'}`}>
                  {showAvatar && (
                    <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-sm font-semibold">
                        {profile?.full_name || profile?.username || 'Unknown User'}
                      </span>
                      <span className="text-xs text-text-secondary">
                        {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
                      </span>
                    </div>
                  )}

                  <div
                    className={`inline-block p-3 rounded-lg ${
                      isOwn
                        ? 'bg-primary text-white'
                        : 'bg-surface border border-border'
                    }`}
                  >
                    {renderMessageContent(message)}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ))}

      {messages.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-text-secondary">No messages yet</p>
            <p className="text-sm text-text-secondary">Be the first to say something!</p>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  )
}