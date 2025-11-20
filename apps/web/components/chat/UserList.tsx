'use client'

import { useState, useEffect } from 'react'
import { supabase, Profile } from '@/lib/supabase'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Users, Circle } from 'lucide-react'

export default function UserList() {
  const [users, setUsers] = useState<Profile[]>([])
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set())

  useEffect(() => {
    // Load users
    const loadUsers = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('username', { ascending: true })

      if (!error && data) {
        setUsers(data)
      }
    }

    loadUsers()

    // Subscribe to presence changes
    const channel = supabase.channel('online-users')
    
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        const online = new Set(Object.keys(state))
        setOnlineUsers(online)
      })
      .on('presence', { event: 'join' }, ({ key }) => {
        setOnlineUsers(prev => new Set([...prev, key]))
      })
      .on('presence', { event: 'leave' }, ({ key }) => {
        setOnlineUsers(prev => {
          const newSet = new Set(prev)
          newSet.delete(key)
          return newSet
        })
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [])

  const onlineUsersList = users.filter(user => onlineUsers.has(user.id))
  const offlineUsersList = users.filter(user => !onlineUsers.has(user.id))

  return (
    <div className="p-4 max-h-64 overflow-y-auto">
      <div className="flex items-center gap-2 mb-3">
        <Users className="w-4 h-4 text-text-secondary" />
        <span className="text-sm font-semibold text-text-secondary uppercase tracking-wide">
          Users ({users.length})
        </span>
      </div>

      {/* Online Users */}
      {onlineUsersList.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Circle className="w-3 h-3 text-green-500 fill-current" />
            <span className="text-xs text-text-secondary uppercase tracking-wide">
              Online ({onlineUsersList.length})
            </span>
          </div>
          <div className="space-y-1">
            {onlineUsersList.map((user) => (
              <div key={user.id} className="flex items-center gap-2 p-1 rounded hover:bg-background">
                <Avatar className="w-6 h-6">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.username} />
                  ) : (
                    <div className="w-full h-full bg-primary flex items-center justify-center text-white text-xs font-semibold">
                      {user.username?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                  )}
                </Avatar>
                <span className="text-sm truncate">{user.full_name || user.username}</span>
                <Circle className="w-2 h-2 text-green-500 fill-current ml-auto" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Offline Users */}
      {offlineUsersList.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Circle className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-text-secondary uppercase tracking-wide">
              Offline ({offlineUsersList.length})
            </span>
          </div>
          <div className="space-y-1">
            {offlineUsersList.slice(0, 5).map((user) => (
              <div key={user.id} className="flex items-center gap-2 p-1 rounded hover:bg-background opacity-60">
                <Avatar className="w-6 h-6">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.username} />
                  ) : (
                    <div className="w-full h-full bg-gray-400 flex items-center justify-center text-white text-xs font-semibold">
                      {user.username?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                  )}
                </Avatar>
                <span className="text-sm truncate">{user.full_name || user.username}</span>
              </div>
            ))}
            {offlineUsersList.length > 5 && (
              <div className="text-xs text-text-secondary pl-8">
                +{offlineUsersList.length - 5} more
              </div>
            )}
          </div>
        </div>
      )}

      {users.length === 0 && (
        <div className="text-center py-4">
          <p className="text-sm text-text-secondary">No users found</p>
        </div>
      )}
    </div>
  )
}