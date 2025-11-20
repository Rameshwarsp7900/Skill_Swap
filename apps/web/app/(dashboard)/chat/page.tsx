'use client'

import { useAuth } from '@/components/chat/AuthProvider'
import LoginForm from '@/components/chat/LoginForm'
import ChatContainer from '@/components/chat/ChatContainer'

export default function ChatPage() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return <LoginForm />
  }

  return <ChatContainer />
}