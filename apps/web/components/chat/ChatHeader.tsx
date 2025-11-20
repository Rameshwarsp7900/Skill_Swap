'use client'

import { Channel } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Hash, Lock, Users, Settings, Info } from 'lucide-react'

interface ChatHeaderProps {
  channel: Channel
}

export default function ChatHeader({ channel }: ChatHeaderProps) {
  return (
    <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          {channel.is_private ? (
            <Lock className="w-5 h-5 text-text-secondary" />
          ) : (
            <Hash className="w-5 h-5 text-text-secondary" />
          )}
          <h1 className="text-lg font-semibold">{channel.name}</h1>
        </div>
        
        {channel.description && (
          <div className="hidden md:block">
            <span className="text-sm text-text-secondary">
              {channel.description}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button size="sm" variant="ghost">
          <Users className="w-4 h-4" />
        </Button>
        <Button size="sm" variant="ghost">
          <Info className="w-4 h-4" />
        </Button>
        <Button size="sm" variant="ghost">
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}