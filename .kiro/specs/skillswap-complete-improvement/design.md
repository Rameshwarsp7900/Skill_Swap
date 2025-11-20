# Design Document

## Overview

This design document outlines the technical architecture and implementation strategy for the complete SkillSwap improvement plan. The design follows a hybrid architecture approach, maintaining PostgreSQL for business logic while integrating Supabase for real-time chat capabilities. The UI will be modernized with glassmorphism design patterns, smooth animations, and mobile-first responsive layouts.

## Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Next.js    │  │ React Native │  │   Framer     │      │
│  │   Web App    │  │  Mobile App  │  │   Motion     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   API Gateway Layer                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         Express.js Backend (Port 8080)               │   │
│  │  - REST API Endpoints                                │   │
│  │  - JWT Authentication                                │   │
│  │  - Socket.io Server                                  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                ▼                       ▼
┌──────────────────────────┐  ┌──────────────────────────┐
│   PostgreSQL Database    │  │   Supabase Platform      │
│  - Users & Auth          │  │  - Chat Messages         │
│  - Sessions & Skills     │  │  - Real-time Sync        │
│  - Credits & Transactions│  │  - File Storage          │
│  - Reviews & Ratings     │  │  - Presence System       │
└──────────────────────────┘  └──────────────────────────┘
```

### Hybrid Database Strategy

**PostgreSQL (Primary):**
- User authentication and profiles
- Session management
- Credit system and transactions
- Skills and matching logic
- Reviews and ratings

**Supabase (Chat & Real-time):**
- Chat messages and conversations
- Typing indicators
- Online/offline presence
- Read receipts
- File attachments storage


## Components and Interfaces

### 1. Bug Fixes Architecture

#### Read Receipts System

**Backend Endpoint:**
```typescript
PUT /api/messages/conversations/:userId/mark-read
- Marks all unread messages in conversation as read
- Emits Socket.io event to sender
- Returns count of messages marked as read
```

**Socket.io Events:**
```typescript
// Server emits
socket.to(`user:${senderId}`).emit('messages_read', {
  readerId: string,
  count: number,
  timestamp: Date
})

// Client listens
socket.on('messages_read', (data) => {
  // Update UI to show double checkmarks
})
```

**Database Schema Update:**
```sql
-- Add index for faster read receipt queries
CREATE INDEX idx_messages_read_status 
ON messages(receiver_id, sender_id, read_at);
```

#### Socket.io Reconnection System

**Configuration:**
```typescript
{
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000
}
```

**Reconnection Flow:**
1. Connection lost → Show "Connecting..." banner
2. Attempt reconnection with exponential backoff
3. On success → Rejoin rooms, refresh messages
4. On failure → Show "Connection failed" with refresh button

### 2. Supabase Integration Architecture

#### Database Schema

**Messages Table:**
```sql
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  receiver_id UUID NOT NULL,
  message_text TEXT,
  message_type VARCHAR(20) DEFAULT 'TEXT',
  media_url TEXT,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Row Level Security:**
```sql
-- Users can only read their own messages
CREATE POLICY "Users can read own messages"
ON chat_messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Users can only insert messages they send
CREATE POLICY "Users can insert own messages"
ON chat_messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);
```

#### Real-time Subscriptions

**Client Implementation:**
```typescript
const subscription = supabase
  .from('chat_messages')
  .on('INSERT', payload => {
    // New message received
    addMessageToUI(payload.new)
  })
  .on('UPDATE', payload => {
    // Message updated (read receipt)
    updateMessageInUI(payload.new)
  })
  .subscribe()
```


### 3. File Upload System Architecture

#### Upload Flow

```
User selects file
      ↓
Validate file type & size
      ↓
Show preview with progress
      ↓
Upload to Supabase Storage
      ↓
Get public URL
      ↓
Create message with media_url
      ↓
Display in chat
```

#### Storage Configuration

**Supabase Storage Bucket:**
```typescript
{
  name: 'chat-attachments',
  public: true,
  fileSizeLimit: 10485760, // 10MB
  allowedMimeTypes: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf'
  ]
}
```

**Upload API:**
```typescript
POST /api/upload
- Accepts multipart/form-data
- Validates file type and size
- Uploads to Supabase Storage
- Returns public URL
```

#### File Display Components

**Image Messages:**
- Inline display with max-width: 400px
- Lightbox on click for full view
- Lazy loading with blur placeholder

**Document Messages:**
- File card with icon, name, size
- Download button
- Preview for PDFs (iframe)

### 4. Message Reactions Architecture

#### Database Schema

**Reactions Table:**
```sql
CREATE TABLE message_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id UUID REFERENCES chat_messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  emoji VARCHAR(10) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(message_id, user_id, emoji)
);

CREATE INDEX idx_reactions_message ON message_reactions(message_id);
```

#### Reaction API

```typescript
POST /api/messages/:messageId/react
Body: { emoji: string }
- Toggles reaction (add if not exists, remove if exists)
- Returns updated reaction counts
- Emits real-time event to all conversation participants
```

#### Real-time Updates

```typescript
socket.on('reaction_updated', ({ messageId, reactions }) => {
  // Update reaction counts in UI
  updateMessageReactions(messageId, reactions)
})
```

#### UI Component

**Reaction Picker:**
- Appears on message hover
- 6 common emojis: ❤️ 👍 😂 😮 😢 🎉
- Smooth scale animation
- Click to toggle reaction


### 5. UI/UX Design System

#### Color Palette (Dark Mode Glassmorphism)

```css
/* Background Layers */
--bg-primary: #0f1117;      /* Main background */
--bg-secondary: #1a1d29;    /* Sidebar, header */
--bg-tertiary: #252938;     /* Input fields, cards */

/* Gradients */
--gradient-primary: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
--gradient-message: linear-gradient(to bottom right, #667eea, #f093fb);
--gradient-button: linear-gradient(to right, #7c3aed, #ec4899);

/* Accent Colors */
--accent-purple: #7c3aed;
--accent-pink: #ec4899;
--accent-green: #10b981;
--accent-blue: #3b82f6;

/* Text Colors */
--text-primary: #f9fafb;
--text-secondary: #9ca3af;
--text-muted: #6b7280;

/* Glass Effect */
--glass-bg: rgba(255, 255, 255, 0.1);
--glass-border: rgba(255, 255, 255, 0.2);
--glass-blur: blur(10px);
```

#### Typography

```css
/* Font Family */
--font-body: 'Inter', system-ui, sans-serif;
--font-heading: 'Space Grotesk', sans-serif;

/* Font Sizes */
--text-xs: 12px;
--text-sm: 14px;
--text-base: 16px;
--text-lg: 18px;
--text-xl: 20px;
--text-2xl: 24px;

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

#### Spacing System

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
```

#### Border Radius

```css
--radius-sm: 8px;
--radius-md: 12px;
--radius-lg: 16px;
--radius-xl: 20px;
--radius-2xl: 24px;
--radius-full: 9999px;
```

#### Animation Timings

```css
--duration-fast: 150ms;
--duration-normal: 300ms;
--duration-slow: 500ms;

--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

### 6. Component Specifications

#### Message Bubble Component

**Sent Messages:**
```tsx
<motion.div
  initial={{ opacity: 0, y: 20, scale: 0.95 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  transition={{ type: "spring", stiffness: 500, damping: 30 }}
  className="ml-auto max-w-[70%]"
>
  <div className="bg-gradient-to-br from-purple-500 to-pink-500 
                  rounded-3xl rounded-tr-md px-5 py-3 
                  shadow-lg hover:shadow-xl transition-shadow">
    <p className="text-white text-[15px]">{text}</p>
    <div className="flex items-center justify-end gap-2 mt-1">
      <span className="text-white/70 text-xs">{time}</span>
      {readAt ? <CheckCheck size={16} /> : <Check size={16} />}
    </div>
  </div>
</motion.div>
```

**Received Messages:**
```tsx
<motion.div
  initial={{ opacity: 0, y: 20, scale: 0.95 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  className="mr-auto max-w-[70%]"
>
  <div className="bg-white/10 backdrop-blur-md 
                  rounded-3xl rounded-tl-md px-5 py-3 
                  border border-white/20 shadow-lg">
    <p className="text-white text-[15px]">{text}</p>
    <span className="text-gray-400 text-xs">{time}</span>
  </div>
</motion.div>
```


#### Typing Indicator Component

```tsx
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  className="flex items-center gap-2 px-4 py-2"
>
  <div className="flex gap-1">
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        animate={{ scale: [1, 1.3, 1] }}
        transition={{
          duration: 0.6,
          repeat: Infinity,
          delay: i * 0.2
        }}
        className="w-2 h-2 bg-gray-400 rounded-full"
      />
    ))}
  </div>
  <span className="text-gray-400 text-sm">{user} is typing...</span>
</motion.div>
```

#### User List Item Component

```tsx
<motion.div
  whileHover={{ scale: 1.02, x: 5 }}
  className="flex items-center gap-3 p-3 rounded-2xl 
             hover:bg-white/10 cursor-pointer transition-all"
>
  <div className="relative">
    <img
      src={avatar}
      className="w-12 h-12 rounded-full ring-2 ring-purple-500/20"
    />
    {isOnline && (
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute -bottom-1 -right-1 w-4 h-4 
                   bg-green-500 rounded-full border-2 border-[#1a1d29]"
      />
    )}
  </div>
  <div className="flex-1 min-w-0">
    <h4 className="text-white font-medium truncate">{name}</h4>
    <p className="text-gray-400 text-sm truncate">{lastMessage}</p>
  </div>
  {unreadCount > 0 && (
    <div className="bg-gradient-to-r from-purple-500 to-pink-500 
                    rounded-full px-2 py-1 min-w-[24px]">
      <span className="text-white text-xs font-semibold">
        {unreadCount}
      </span>
    </div>
  )}
</motion.div>
```

#### Message Input Component

```tsx
<div className="p-4 bg-[#1a1d29] border-t border-white/10">
  <div className="flex items-end gap-3">
    <button className="p-3 hover:bg-white/10 rounded-full transition">
      <Paperclip className="w-5 h-5 text-gray-400" />
    </button>
    
    <div className="flex-1 bg-[#252938] rounded-3xl px-5 py-3 
                    flex items-center gap-3">
      <input
        type="text"
        placeholder="Type a message..."
        className="flex-1 bg-transparent text-white 
                   placeholder-gray-400 outline-none"
      />
      <button className="p-2 hover:bg-white/10 rounded-full">
        <Smile className="w-5 h-5 text-gray-400" />
      </button>
    </div>
    
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="bg-gradient-to-r from-purple-500 to-pink-500 
                 rounded-full p-4 shadow-lg"
    >
      <Send className="w-5 h-5 text-white" />
    </motion.button>
  </div>
</div>
```

### 7. Social Media Icons Design

**Implementation using UIverse.io design:**

```tsx
<div className="flex gap-4">
  {socialLinks.map((link) => (
    <motion.a
      key={link.platform}
      href={link.url}
      target="_blank"
      whileHover={{ scale: 1.1, rotate: 5 }}
      whileTap={{ scale: 0.95 }}
      className="relative w-12 h-12 rounded-full 
                 flex items-center justify-center
                 bg-gradient-to-br from-purple-500 to-pink-500
                 shadow-lg hover:shadow-2xl transition-shadow
                 group"
    >
      <motion.div
        className="absolute inset-0 rounded-full opacity-0 
                   group-hover:opacity-100 transition-opacity"
        animate={{
          boxShadow: [
            '0 0 0 0 rgba(124, 58, 237, 0.7)',
            '0 0 0 10px rgba(124, 58, 237, 0)',
          ]
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      <link.Icon className="w-6 h-6 text-white relative z-10" />
    </motion.a>
  ))}
</div>
```

**Supported Platforms:**
- Facebook (blue gradient)
- Twitter (cyan gradient)
- Instagram (pink-orange gradient)
- LinkedIn (blue gradient)
- GitHub (purple gradient)
- YouTube (red gradient)


## Data Models

### Supabase Chat Schema

```typescript
interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  receiver_id: string;
  message_text: string | null;
  message_type: 'TEXT' | 'IMAGE' | 'FILE';
  media_url: string | null;
  read_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

interface MessageReaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: Date;
}

interface TypingIndicator {
  conversation_id: string;
  user_id: string;
  user_name: string;
  timestamp: Date;
}

interface UserPresence {
  user_id: string;
  status: 'online' | 'offline' | 'away';
  last_seen: Date;
}
```

### Frontend State Models

```typescript
interface ChatState {
  conversations: Conversation[];
  activeConversation: string | null;
  messages: Record<string, Message[]>;
  typingUsers: Record<string, string[]>;
  onlineUsers: Set<string>;
  unreadCounts: Record<string, number>;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  type: 'TEXT' | 'IMAGE' | 'FILE';
  mediaUrl?: string;
  readAt?: Date;
  reactions: ReactionGroup[];
  createdAt: Date;
}

interface ReactionGroup {
  emoji: string;
  count: number;
  users: string[];
}
```

## Error Handling

### Error Categories

**Network Errors:**
- Connection timeout → Retry with exponential backoff
- Connection lost → Show reconnecting banner
- API error → Display toast with error message

**Validation Errors:**
- Invalid file type → Show inline error
- File too large → Show size limit message
- Empty message → Disable send button

**Authentication Errors:**
- Token expired → Redirect to login
- Unauthorized → Show permission denied message

**Database Errors:**
- Query failed → Log to monitoring, show generic error
- Constraint violation → Show user-friendly message

### Error UI Components

```tsx
// Toast Notification
<Toast variant="error">
  <AlertCircle className="w-5 h-5" />
  <span>Failed to send message. Please try again.</span>
  <button onClick={retry}>Retry</button>
</Toast>

// Connection Banner
<Banner variant="warning">
  <Wifi className="w-5 h-5 animate-pulse" />
  <span>Reconnecting... Attempt {attempt} of 5</span>
</Banner>

// Inline Error
<div className="text-red-400 text-sm mt-1">
  <AlertCircle className="w-4 h-4 inline" />
  File size must be less than 10MB
</div>
```

## Testing Strategy

### Unit Tests

**Components:**
- MessageBubble rendering with different props
- TypingIndicator animation behavior
- UserListItem online status display
- MessageInput validation logic

**Utilities:**
- File size formatting
- Time formatting
- URL validation
- Emoji detection

### Integration Tests

**Chat Flow:**
1. User sends message
2. Message appears in UI
3. Socket.io broadcasts to receiver
4. Receiver sees message
5. Receiver reads message
6. Sender sees read receipt

**File Upload Flow:**
1. User selects file
2. Validation passes
3. Upload to Supabase
4. Message created with URL
5. File displays in chat

### E2E Tests

**Critical Paths:**
- Complete authentication flow
- Send and receive messages
- Upload and view files
- Add and remove reactions
- Reconnection after disconnect

### Performance Tests

**Metrics:**
- Message send latency < 200ms
- File upload time < 3s for 5MB
- UI render time < 100ms
- Memory usage < 100MB
- Bundle size < 500KB

## Security Considerations

### Authentication
- JWT tokens with 7-day expiration
- Refresh token rotation
- Secure httpOnly cookies
- CSRF protection

### Authorization
- Row Level Security in Supabase
- User can only access own messages
- File URLs with signed tokens
- Rate limiting on API endpoints

### Data Protection
- Input sanitization
- XSS prevention
- SQL injection prevention (Prisma)
- File type validation
- File size limits

### Privacy
- End-to-end encryption (future)
- Message deletion
- User blocking
- Report abuse functionality

## Performance Optimization

### Frontend
- Code splitting by route
- Lazy loading images
- Virtual scrolling for long lists
- Debounced typing indicators
- Memoized components
- Service worker caching

### Backend
- Database query optimization
- Connection pooling
- Redis caching (future)
- CDN for static assets
- Gzip compression

### Real-time
- Socket.io rooms for conversations
- Selective event broadcasting
- Message batching
- Presence heartbeat optimization

## Deployment Strategy

### Staging Environment
1. Deploy backend to Railway staging
2. Deploy frontend to Vercel preview
3. Run automated tests
4. Manual QA testing
5. Performance benchmarks

### Production Deployment
1. Database migration (zero downtime)
2. Backend deployment (rolling update)
3. Frontend deployment (atomic)
4. Smoke tests
5. Monitor error rates
6. Gradual rollout (10% → 50% → 100%)

### Rollback Plan
- Keep previous Docker images
- Database migration rollback scripts
- Feature flags for new features
- Instant Vercel rollback
- Monitoring alerts

## Monitoring and Observability

### Metrics
- Message delivery rate
- Average latency
- Error rates by endpoint
- Active connections
- File upload success rate

### Logging
- Structured JSON logs
- User actions
- API requests
- Errors with stack traces
- Performance metrics

### Alerts
- Error rate > 5%
- Latency > 1s
- Connection failures
- Database issues
- Storage quota warnings
