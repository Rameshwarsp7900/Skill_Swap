'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Send, 
  Paperclip, 
  Smile, 
  Video, 
  Phone, 
  Calendar,
  Image as ImageIcon,
  File
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface MessageInputProps {
  onSendMessage: (
    content: string, 
    messageType?: 'text' | 'image' | 'file' | 'meeting',
    fileUrl?: string,
    metadata?: any
  ) => void
}

export default function MessageInput({ onSendMessage }: MessageInputProps) {
  const [message, setMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim()) {
      onSendMessage(message.trim())
      setMessage('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleGoogleMeet = () => {
    const meetUrl = 'https://meet.google.com/new'
    window.open(meetUrl, '_blank')
    onSendMessage(
      `📹 Let's meet! I've started a Google Meet session.`,
      'meeting',
      undefined,
      { type: 'google-meet', url: meetUrl }
    )
  }

  const handleZoomMeeting = () => {
    const zoomUrl = 'https://zoom.us/start/videomeeting'
    window.open(zoomUrl, '_blank')
    onSendMessage(
      `📞 Let's connect! I've started a Zoom meeting.`,
      'meeting',
      undefined,
      { type: 'zoom', url: zoomUrl }
    )
  }

  const handleScheduleMeeting = () => {
    const calendarUrl = 'https://calendar.google.com/calendar/u/0/r/eventedit'
    window.open(calendarUrl, '_blank')
    onSendMessage(
      `📅 I'm scheduling a meeting. Check your calendar for the invite!`,
      'meeting',
      undefined,
      { type: 'calendar', url: calendarUrl }
    )
  }

  const handleFileUpload = async (file: File, type: 'image' | 'file') => {
    setIsUploading(true)
    
    try {
      // In a real app, you'd upload to Supabase Storage
      // For now, we'll just simulate the upload
      const fileName = file.name
      const fileSize = (file.size / 1024 / 1024).toFixed(2) + ' MB'
      
      onSendMessage(
        `${fileName} (${fileSize})`,
        type,
        undefined,
        { fileName, fileSize, fileType: file.type }
      )
    } catch (error) {
      console.error('Upload error:', error)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="p-4 border-t border-border bg-surface">
      {/* Quick Actions */}
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-border">
        <span className="text-sm text-text-secondary">Quick Actions:</span>
        
        <Button
          size="sm"
          variant="outline"
          onClick={handleGoogleMeet}
          className="text-xs"
        >
          <Video className="w-3 h-3 mr-1" />
          Google Meet
        </Button>
        
        <Button
          size="sm"
          variant="outline"
          onClick={handleZoomMeeting}
          className="text-xs"
        >
          <Phone className="w-3 h-3 mr-1" />
          Zoom
        </Button>
        
        <Button
          size="sm"
          variant="outline"
          onClick={handleScheduleMeeting}
          className="text-xs"
        >
          <Calendar className="w-3 h-3 mr-1" />
          Schedule
        </Button>
      </div>

      {/* Message Input */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        {/* Attachment Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="ghost" type="button">
              <Paperclip className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => imageInputRef.current?.click()}>
              <ImageIcon className="w-4 h-4 mr-2" />
              Upload Image
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
              <File className="w-4 h-4 mr-2" />
              Upload File
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Message Input */}
        <div className="flex-1">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            disabled={isUploading}
            className="resize-none"
          />
        </div>

        {/* Emoji Button */}
        <Button size="sm" variant="ghost" type="button">
          <Smile className="w-4 h-4" />
        </Button>

        {/* Send Button */}
        <Button 
          type="submit" 
          disabled={!message.trim() || isUploading}
          className="px-4"
        >
          <Send className="w-4 h-4" />
        </Button>

        {/* Hidden File Inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) {
              handleFileUpload(file, 'image')
            }
          }}
        />
        
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) {
              handleFileUpload(file, 'file')
            }
          }}
        />
      </form>
    </div>
  )
}