'use client'

import { useState } from 'react'
import { Channel } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Plus, Hash, Lock } from 'lucide-react'

interface ChannelListProps {
  channels: Channel[]
  activeChannel: Channel | null
  onChannelSelect: (channel: Channel) => void
  onCreateChannel: (name: string, description?: string, isPrivate?: boolean) => void
}

export default function ChannelList({
  channels,
  activeChannel,
  onChannelSelect,
  onCreateChannel,
}: ChannelListProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newChannelName, setNewChannelName] = useState('')
  const [newChannelDescription, setNewChannelDescription] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault()
    if (newChannelName.trim()) {
      onCreateChannel(newChannelName.trim(), newChannelDescription.trim() || undefined, isPrivate)
      setNewChannelName('')
      setNewChannelDescription('')
      setIsPrivate(false)
      setIsCreateDialogOpen(false)
    }
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-sm text-text-secondary uppercase tracking-wide">
          Channels
        </h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
              <Plus className="w-4 h-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Channel</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateChannel} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="channel-name">Channel Name</Label>
                <Input
                  id="channel-name"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="e.g. general, random, help"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="channel-description">Description (optional)</Label>
                <Textarea
                  id="channel-description"
                  value={newChannelDescription}
                  onChange={(e) => setNewChannelDescription(e.target.value)}
                  placeholder="What's this channel about?"
                  rows={3}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="private-channel"
                  checked={isPrivate}
                  onCheckedChange={setIsPrivate}
                />
                <Label htmlFor="private-channel">Private Channel</Label>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Create Channel</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-1">
        {channels.map((channel) => (
          <button
            key={channel.id}
            onClick={() => onChannelSelect(channel)}
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-sm transition-colors ${
              activeChannel?.id === channel.id
                ? 'bg-primary/10 text-primary'
                : 'hover:bg-background text-text-secondary hover:text-text'
            }`}
          >
            {channel.is_private ? (
              <Lock className="w-4 h-4 flex-shrink-0" />
            ) : (
              <Hash className="w-4 h-4 flex-shrink-0" />
            )}
            <span className="truncate">{channel.name}</span>
          </button>
        ))}
      </div>

      {channels.length === 0 && (
        <div className="text-center py-8">
          <p className="text-text-secondary text-sm mb-2">No channels yet</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Channel
          </Button>
        </div>
      )}
    </div>
  )
}