# 🚀 Next.js Chat + Supabase Integration Plan

## 📋 Overview

Integrating the Next.js Clerk chat application with Supabase authentication and creating a modular, production-ready chat system for SkillSwap.

## 🔄 Migration Strategy

### **From Clerk to Supabase**
- Replace `@clerk/nextjs` with `@supabase/auth-helpers-nextjs`
- Convert Clerk auth components to Supabase auth
- Maintain existing UI/UX patterns
- Keep all existing features working

### **Modular Architecture**
Instead of single page components, create:
- Separate components for each feature
- Reusable UI components
- Service layer for business logic
- Custom hooks for state management

## 🏗️ New Modular Structure

```
apps/web/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx              # Login page
│   │   ├── signup/
│   │   │   └── page.tsx              # Signup page
│   │   └── reset-password/
│   │       └── page.tsx              # Password reset
│   ├── (dashboard)/
│   │   ├── chat/
│   │   │   ├── page.tsx              # Main chat dashboard
│   │   │   ├── [channelId]/
│   │   │   │   └── page.tsx          # Individual channel
│   │   │   └── direct/
│   │   │       └── [userId]/
│   │   │           └── page.tsx      # Direct messages
│   │   ├── channels/
│   │   │   ├── page.tsx              # Channel list
│   │   │   ├── create/
│   │   │   │   └── page.tsx          # Create channel
│   │   │   └── [id]/
│   │   │       └── settings/
│   │   │           └── page.tsx      # Channel settings
│   │   └── users/
│   │       ├── page.tsx              # User directory
│   │       └── [id]/
│   │           └── page.tsx          # User profile
│   └── api/
│       ├── auth/
│       │   ├── callback/
│       │   │   └── route.ts          # Auth callback
│       │   └── signout/
│       │       └── route.ts          # Sign out
│       ├── channels/
│       │   ├── route.ts              # Channel CRUD
│       │   └── [id]/
│       │       ├── route.ts          # Single channel
│       │       └── messages/
│       │           └── route.ts      # Channel messages
│       ├── messages/
│       │   ├── route.ts              # Message operations
│       │   └── [id]/
│       │       └── route.ts          # Single message
│       └── users/
│           ├── route.ts              # User operations
│           └── [id]/
│               └── route.ts          # Single user
├── components/
│   ├── auth/
│   │   ├── AuthProvider.tsx          # Supabase auth provider
│   │   ├── LoginForm.tsx             # Login form component
│   │   ├── SignupForm.tsx            # Signup form component
│   │   ├── PasswordReset.tsx         # Password reset component
│   │   ├── ProtectedRoute.tsx        # Route protection
│   │   └── UserButton.tsx            # User menu button
│   ├── chat/
│   │   ├── ChatContainer.tsx         # Main chat container
│   │   ├── MessageList.tsx           # Message list with virtualization
│   │   ├── MessageItem.tsx           # Individual message
│   │   ├── MessageInput.tsx          # Message input with formatting
│   │   ├── TypingIndicator.tsx       # Typing indicator
│   │   ├── MessageReactions.tsx      # Message reactions
│   │   ├── MessageThread.tsx         # Message threads
│   │   └── ChatHeader.tsx            # Chat header
│   ├── channels/
│   │   ├── ChannelList.tsx           # Channel sidebar
│   │   ├── ChannelItem.tsx           # Channel list item
│   │   ├── CreateChannel.tsx         # Create channel modal
│   │   ├── ChannelSettings.tsx       # Channel settings
│   │   └── ChannelMembers.tsx        # Channel members list
│   ├── users/
│   │   ├── UserList.tsx              # Online users list
│   │   ├── UserItem.tsx              # User list item
│   │   ├── UserProfile.tsx           # User profile modal
│   │   ├── UserStatus.tsx            # User status indicator
│   │   └── UserSearch.tsx            # User search component
│   ├── meetings/
│   │   ├── MeetingScheduler.tsx      # Schedule meetings
│   │   ├── MeetingInvite.tsx         # Meeting invitations
│   │   ├── MeetingCard.tsx           # Meeting card component
│   │   └── MeetingHistory.tsx        # Past meetings
│   ├── shared/
│   │   ├── Avatar.tsx                # User avatar
│   │   ├── FileUpload.tsx            # File upload component
│   │   ├── EmojiPicker.tsx           # Emoji picker
│   │   ├── ImagePreview.tsx          # Image preview
│   │   ├── LoadingSpinner.tsx        # Loading states
│   │   └── ErrorBoundary.tsx         # Error handling
│   └── ui/
│       └── [shadcn components]       # Existing UI components
├── lib/
│   ├── supabase/
│   │   ├── client.ts                 # Supabase client
│   │   ├── server.ts                 # Server-side client
│   │   ├── middleware.ts             # Auth middleware
│   │   └── realtime.ts               # Realtime subscriptions
│   ├── hooks/
│   │   ├── useAuth.ts                # Auth hook
│   │   ├── useChat.ts                # Chat hook
│   │   ├── useMessages.ts            # Messages hook
│   │   ├── useChannels.ts            # Channels hook
│   │   ├── useUsers.ts               # Users hook
│   │   └── useRealtime.ts            # Realtime hook
│   ├── services/
│   │   ├── auth.service.ts           # Auth service
│   │   ├── chat.service.ts           # Chat service
│   │   ├── message.service.ts        # Message service
│   │   ├── channel.service.ts        # Channel service
│   │   └── user.service.ts           # User service
│   └── store/
│       ├── auth-store.ts             # Auth state
│       ├── chat-store.ts             # Chat state
│       ├── channel-store.ts          # Channel state
│       └── user-store.ts             # User state
└── types/
    ├── auth.types.ts                 # Auth types
    ├── chat.types.ts                 # Chat types
    ├── message.types.ts              # Message types
    └── user.types.ts                 # User types
```

## 🗄️ Supabase Database Schema

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  status TEXT DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'away', 'busy')),
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Channels
CREATE TABLE channels (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT DEFAULT 'public' CHECK (type IN ('public', 'private', 'direct')),
  created_by UUID REFERENCES auth.users NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Channel Members
CREATE TABLE channel_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  channel_id UUID REFERENCES channels ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(channel_id, user_id)
);

-- Messages
CREATE TABLE messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  channel_id UUID REFERENCES channels ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  content TEXT,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'meeting')),
  file_url TEXT,
  file_name TEXT,
  file_size INTEGER,
  metadata JSONB,
  parent_id UUID REFERENCES messages ON DELETE CASCADE, -- For threads
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Message Reactions
CREATE TABLE message_reactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  message_id UUID REFERENCES messages ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(message_id, user_id, emoji)
);

-- Message Read Status
CREATE TABLE message_reads (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  message_id UUID REFERENCES messages ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(message_id, user_id)
);

-- Typing Indicators (temporary, can use Supabase Realtime)
CREATE TABLE typing_indicators (
  channel_id UUID REFERENCES channels ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (channel_id, user_id)
);

-- Indexes for performance
CREATE INDEX idx_messages_channel_id ON messages(channel_id);
CREATE INDEX idx_messages_user_id ON messages(user_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_channel_members_channel_id ON channel_members(channel_id);
CREATE INDEX idx_channel_members_user_id ON channel_members(user_id);
CREATE INDEX idx_message_reads_user_id ON message_reads(user_id);

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reads ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Profiles: Users can read all profiles, but only update their own
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Channels: Users can see channels they're members of
CREATE POLICY "Users can view channels they're members of"
  ON channels FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM channel_members
      WHERE channel_members.channel_id = channels.id
      AND channel_members.user_id = auth.uid()
    )
  );

-- Messages: Users can see messages in channels they're members of
CREATE POLICY "Users can view messages in their channels"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM channel_members
      WHERE channel_members.channel_id = messages.channel_id
      AND channel_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages in their channels"
  ON messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM channel_members
      WHERE channel_members.channel_id = messages.channel_id
      AND channel_members.user_id = auth.uid()
    )
    AND auth.uid() = user_id
  );

-- Functions
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_channels_updated_at
  BEFORE UPDATE ON channels
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_messages_updated_at
  BEFORE UPDATE ON messages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## 📦 Required Dependencies

```json
{
  "dependencies": {
    "@supabase/auth-helpers-nextjs": "^0.8.7",
    "@supabase/supabase-js": "^2.39.0",
    "zustand": "^4.4.7",
    "date-fns": "^3.0.0",
    "react-virtuoso": "^4.6.2",
    "emoji-picker-react": "^4.5.16"
  }
}
```

## 🔐 Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🚀 Implementation Steps

### **Phase 1: Setup (Waiting for Credentials)**
1. ✅ Clone next-clerk repository
2. ⏳ Get Supabase credentials from you
3. ⏳ Create Supabase project and database
4. ⏳ Run database migrations
5. ⏳ Configure environment variables

### **Phase 2: Authentication Migration**
1. Replace Clerk with Supabase Auth
2. Create auth components (Login, Signup, etc.)
3. Implement auth middleware
4. Add protected routes
5. Test authentication flow

### **Phase 3: Modular Components**
1. Break down monolithic components
2. Create reusable UI components
3. Implement custom hooks
4. Add service layer
5. Set up state management

### **Phase 4: Chat Features**
1. Channel management
2. Real-time messaging
3. Typing indicators
4. Message reactions
5. File uploads
6. User presence

### **Phase 5: Integration**
1. Integrate with SkillSwap
2. Connect with existing users
3. Add meeting scheduling
4. Implement skill-based channels
5. Mobile optimization

## 📋 Next Steps

**🔴 WAITING FOR SUPABASE CREDENTIALS**

Please provide:
1. **Supabase Project URL**
2. **Supabase Anon Key**
3. **Supabase Service Role Key** (optional)

Once provided, I will:
1. Set up the database schema
2. Configure authentication
3. Create all modular components
4. Integrate with SkillSwap
5. Test and deploy

---

**Ready to proceed once credentials are provided!** 🚀