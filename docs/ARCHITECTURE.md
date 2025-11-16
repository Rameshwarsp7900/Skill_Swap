# SkillSwap Architecture Documentation

## System Overview

SkillSwap is built as a modern monorepo application with clear separation between frontend, backend, and shared packages.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐              ┌──────────────────┐    │
│  │   Web App        │              │   Mobile App     │    │
│  │   (Next.js 14)   │              │  (React Native)  │    │
│  │                  │              │                  │    │
│  │  - React Query   │              │  - Expo          │    │
│  │  - Zustand       │              │  - Navigation    │    │
│  │  - Tailwind CSS  │              │  - Native Maps   │    │
│  └────────┬─────────┘              └────────┬─────────┘    │
│           │                                 │               │
└───────────┼─────────────────────────────────┼───────────────┘
            │                                 │
            │         HTTP/REST API           │
            │         WebSocket (Socket.io)   │
            │                                 │
┌───────────┴─────────────────────────────────┴───────────────┐
│                     API Gateway Layer                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           Express.js API Server                       │  │
│  │                                                        │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │  │
│  │  │  Auth    │  │ Sessions │  │ Messages │           │  │
│  │  │  Routes  │  │  Routes  │  │  Routes  │  ...      │  │
│  │  └──────────┘  └──────────┘  └──────────┘           │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────┐   │  │
│  │  │         Middleware Layer                      │   │  │
│  │  │  - Authentication (JWT)                       │   │  │
│  │  │  - Rate Limiting                              │   │  │
│  │  │  - Error Handling                             │   │  │
│  │  │  - Request Validation                         │   │  │
│  │  └──────────────────────────────────────────────┘   │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────┐   │  │
│  │  │         Socket.io Server                      │   │  │
│  │  │  - Real-time messaging                        │   │  │
│  │  │  - Typing indicators                          │   │  │
│  │  │  - Online status                              │   │  │
│  │  └──────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
└───────────────────────────┬───────────────────────────────────┘
                            │
┌───────────────────────────┴───────────────────────────────────┐
│                     Data Layer                                 │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Prisma ORM                               │  │
│  │  - Type-safe database client                         │  │
│  │  - Migration management                              │  │
│  │  - Query optimization                                │  │
│  └────────────────────┬─────────────────────────────────┘  │
│                       │                                      │
│  ┌────────────────────┴─────────────────────────────────┐  │
│  │           PostgreSQL Database                         │  │
│  │                                                        │  │
│  │  Tables:                                              │  │
│  │  - Users, Skills, UserSkills                         │  │
│  │  - Sessions, Availability                            │  │
│  │  - Messages, Reviews                                 │  │
│  │  - Transactions, Notifications                       │  │
│  │  - Verification, Reports, Badges                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   External Services                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   AWS    │  │ SendGrid │  │  Stripe  │  │  Google  │   │
│  │    S3    │  │  Email   │  │ Payments │  │   Maps   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Authentication Flow

```
User → Web App → API Server → Database
                    ↓
                JWT Token
                    ↓
              Store in Client
                    ↓
         Include in API Requests
```

### 2. Session Request Flow

```
Learner → Request Session → API Server
                              ↓
                        Check Credits
                              ↓
                        Create Session
                              ↓
                    Notify Teacher (Socket.io)
                              ↓
Teacher → Accept/Decline → Update Session Status
                              ↓
                    Notify Learner (Socket.io)
```

### 3. Real-time Messaging Flow

```
User A → Send Message → Socket.io Server
                            ↓
                      Save to Database
                            ↓
                    Emit to User B (Socket.io)
                            ↓
                      User B Receives
```

### 4. Credit Transfer Flow

```
Session Complete → Both Users Check Out
                        ↓
                  Verify Completion
                        ↓
              Transfer Credits (Transaction)
                        ↓
            Update User Balances
                        ↓
          Create Transaction Record
                        ↓
            Notify Both Users
```

## Component Architecture

### Frontend (Next.js)

```
app/
├── (auth)/                 # Auth routes group
│   ├── login/
│   └── register/
├── (dashboard)/            # Protected routes group
│   ├── dashboard/
│   ├── discover/
│   ├── profile/
│   ├── sessions/
│   ├── messages/
│   └── credits/
├── api/                    # API routes (NextAuth)
├── layout.tsx              # Root layout
└── page.tsx                # Landing page

components/
├── ui/                     # Base UI components
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   └── ...
├── features/               # Feature components
│   ├── session-card.tsx
│   ├── user-card.tsx
│   ├── message-bubble.tsx
│   └── ...
└── shared/                 # Shared components
    ├── header.tsx
    ├── sidebar.tsx
    └── ...

lib/
├── api-client.ts           # Axios instance
├── store/                  # Zustand stores
│   ├── auth-store.ts
│   ├── credit-store.ts
│   └── ...
├── hooks/                  # Custom hooks
│   ├── use-user.ts
│   ├── use-sessions.ts
│   └── ...
└── utils.ts                # Utility functions
```

### Backend (Express)

```
src/
├── routes/                 # API routes
│   ├── auth.ts
│   ├── users.ts
│   ├── skills.ts
│   ├── sessions.ts
│   ├── messages.ts
│   ├── credits.ts
│   ├── reviews.ts
│   └── notifications.ts
├── middleware/             # Express middleware
│   ├── auth.ts
│   ├── error-handler.ts
│   └── rate-limit.ts
├── socket/                 # Socket.io handlers
│   └── handlers.ts
├── utils/                  # Utilities
│   ├── db.ts
│   ├── email.ts
│   └── upload.ts
└── index.ts                # Server entry point
```

## Database Schema Relationships

```
User
├── UserSkills (1:N)
│   └── Skill (N:1)
├── Sessions as Teacher (1:N)
├── Sessions as Learner (1:N)
├── Messages Sent (1:N)
├── Messages Received (1:N)
├── Reviews Given (1:N)
├── Reviews Received (1:N)
├── Transactions From (1:N)
├── Transactions To (1:N)
├── Notifications (1:N)
├── UserBadges (1:N)
│   └── Badge (N:1)
├── Favorites (1:N)
├── Blocked Users (1:N)
├── Reports Created (1:N)
├── Reports Received (1:N)
├── Verification (1:1)
├── Availability (1:N)
└── Streak (1:1)

Session
├── Teacher (N:1 → User)
├── Learner (N:1 → User)
├── UserSkill (N:1)
├── Transactions (1:N)
├── Messages (1:N)
├── Review (1:1)
└── Reports (1:N)
```

## State Management

### Client State (Zustand)

```typescript
// Auth Store
{
  user: User | null,
  token: string | null,
  setAuth: (user, token) => void,
  logout: () => void
}

// Credit Store
{
  balance: number,
  transactions: Transaction[],
  updateBalance: (amount) => void
}

// Notification Store
{
  notifications: Notification[],
  unreadCount: number,
  markAsRead: (id) => void
}
```

### Server State (React Query)

```typescript
// Queries
useQuery(['user', userId])
useQuery(['sessions', 'upcoming'])
useQuery(['messages', conversationId])
useQuery(['skills'])

// Mutations
useMutation(createSession)
useMutation(sendMessage)
useMutation(submitReview)
```

## Security Architecture

### Authentication Flow

```
1. User Login
   ↓
2. Verify Credentials (bcrypt)
   ↓
3. Generate JWT Token
   ↓
4. Return Token to Client
   ↓
5. Client Stores Token
   ↓
6. Include Token in Headers
   ↓
7. Server Verifies Token
   ↓
8. Grant Access to Protected Routes
```

### Authorization Layers

```
1. Route Level
   - Public routes (no auth)
   - Protected routes (auth required)
   - Admin routes (admin role required)

2. Resource Level
   - Own resources (user can edit own profile)
   - Related resources (participants can view session)
   - Public resources (anyone can view skills)

3. Action Level
   - Create (sufficient credits, verified)
   - Read (authorized to view)
   - Update (owner or admin)
   - Delete (owner or admin)
```

## Performance Optimizations

### Database

```
- Indexes on frequently queried columns
- Connection pooling (max 20 connections)
- Query result caching (Redis - future)
- Pagination (max 50 items per page)
- Efficient joins and relations
```

### Frontend

```
- Code splitting by route
- Lazy loading components
- Image optimization (Next.js Image)
- React Query caching (5-60 seconds)
- Skeleton loading states
- Debounced search inputs
```

### API

```
- Response compression (gzip)
- Rate limiting (100 req/15min)
- Efficient database queries
- Batch operations where possible
- CDN for static assets
```

## Scalability Considerations

### Horizontal Scaling

```
Load Balancer
    ↓
┌───────┬───────┬───────┐
│ API 1 │ API 2 │ API 3 │
└───┬───┴───┬───┴───┬───┘
    └───────┴───────┘
          ↓
    Database Pool
```

### Caching Strategy

```
Level 1: Browser Cache (static assets)
Level 2: CDN Cache (images, videos)
Level 3: Application Cache (React Query)
Level 4: Redis Cache (API responses)
Level 5: Database Query Cache
```

### Database Scaling

```
Primary Database (Write)
    ↓
Read Replicas (Read)
    ↓
Connection Pooling
    ↓
Query Optimization
```

## Monitoring & Logging

### Application Monitoring

```
- Error tracking (Sentry)
- Performance monitoring (Lighthouse)
- API response times
- Database query performance
- User analytics (Mixpanel/Amplitude)
```

### Logging Strategy

```
- Error logs (all errors)
- Access logs (API requests)
- Audit logs (sensitive operations)
- Performance logs (slow queries)
- Security logs (failed auth attempts)
```

## Deployment Architecture

### Production Setup

```
┌─────────────────────────────────────┐
│         Vercel (Frontend)           │
│  - Next.js Web App                  │
│  - Edge Functions                   │
│  - CDN Distribution                 │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│       Railway (Backend)             │
│  - Express API Server               │
│  - Socket.io Server                 │
│  - Auto-scaling                     │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│    AWS RDS (Database)               │
│  - PostgreSQL 15                    │
│  - Automated backups                │
│  - Multi-AZ deployment              │
└─────────────────────────────────────┘

External Services:
- AWS S3 (File Storage)
- SendGrid (Email)
- Stripe (Payments)
- Google Maps (Location)
```

## Technology Decisions

### Why Next.js?
- Server-side rendering for SEO
- App Router for modern routing
- Built-in optimization
- Great developer experience

### Why Express?
- Lightweight and flexible
- Large ecosystem
- Easy Socket.io integration
- TypeScript support

### Why PostgreSQL?
- ACID compliance
- Complex queries support
- JSON support
- Mature and reliable

### Why Prisma?
- Type-safe database access
- Automatic migrations
- Great developer experience
- Active development

### Why Socket.io?
- Real-time bidirectional communication
- Automatic reconnection
- Room support
- Fallback mechanisms

---

This architecture is designed to be:
- **Scalable**: Can handle growth in users and data
- **Maintainable**: Clear separation of concerns
- **Secure**: Multiple layers of security
- **Performant**: Optimized at every layer
- **Developer-friendly**: Modern tools and patterns
