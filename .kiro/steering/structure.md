---
inclusion: always
---

# Project Structure

## Monorepo Organization

The project follows a monorepo structure with separate packages for web, mobile, and backend:

```
/
├── apps/
│   ├── web/              # Next.js web application
│   ├── mobile/           # React Native mobile app
│   └── api/              # Express.js backend
├── packages/
│   ├── shared/           # Shared utilities and types
│   ├── ui/               # Shared UI components
│   └── database/         # Prisma schema and migrations
└── docs/                 # Documentation
```

## Web Application Structure

```
apps/web/
├── app/                  # Next.js App Router
│   ├── (auth)/          # Auth routes (login, register)
│   ├── (dashboard)/     # Protected dashboard routes
│   ├── api/             # API routes (NextAuth, etc.)
│   └── layout.tsx       # Root layout
├── components/
│   ├── ui/              # Shadcn/ui components
│   ├── features/        # Feature-specific components
│   └── shared/          # Shared components
├── lib/
│   ├── api/             # API client functions
│   ├── hooks/           # Custom React hooks
│   ├── store/           # Zustand stores
│   └── utils/           # Utility functions
├── public/              # Static assets
└── styles/              # Global styles
```

## Backend Structure

```
apps/api/
├── src/
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Express middleware
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   ├── validators/      # Request validators
│   ├── socket/          # Socket.io handlers
│   └── index.ts         # Entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   ├── migrations/      # Database migrations
│   └── seed.ts          # Database seeding
└── tests/               # API tests
```

## Mobile Application Structure

```
apps/mobile/
├── src/
│   ├── screens/         # Screen components
│   ├── components/      # Reusable components
│   ├── navigation/      # Navigation configuration
│   ├── store/           # Zustand stores
│   ├── services/        # API services
│   ├── hooks/           # Custom hooks
│   └── utils/           # Utility functions
├── assets/              # Images, fonts, etc.
└── app.json             # Expo configuration
```

## Database Schema

### Core Tables
- **Users**: User accounts and profiles
- **Skills**: Master list of available skills
- **UserSkills**: Junction table for user-skill relationships (offering/seeking)
- **Sessions**: Skill exchange sessions
- **Availability**: User availability schedules
- **Transactions**: Credit transaction history
- **Messages**: Direct messaging between users
- **Reviews**: Session reviews and ratings

### Supporting Tables
- **Verification**: ID and skill verification records
- **Reports**: User reports and safety issues
- **BlockedUsers**: User blocking relationships
- **Notifications**: In-app notifications
- **Badges**: Achievement badges
- **UserBadges**: User-badge relationships
- **Favorites**: Favorited users
- **Streaks**: Activity streak tracking

## Key Architectural Patterns

### API Structure
- RESTful API endpoints organized by resource
- JWT-based authentication
- Express middleware for validation and error handling
- Socket.io for real-time messaging

### State Management
- Zustand for global state (user, credits, notifications)
- TanStack Query for server state caching
- Local state with React hooks for UI state

### File Organization
- Feature-based organization for components
- Shared utilities in packages/shared
- Type definitions co-located with features
- API routes mirror backend endpoints

### Authentication Flow
- NextAuth.js for web authentication
- JWT tokens stored in httpOnly cookies
- Refresh token rotation
- Protected routes with middleware

### Real-time Features
- Socket.io for messaging
- Room-based chat (one room per conversation)
- Typing indicators and read receipts
- Push notifications via Expo Notifications (mobile)

## Naming Conventions

- **Files**: kebab-case (user-profile.tsx)
- **Components**: PascalCase (UserProfile)
- **Functions**: camelCase (getUserProfile)
- **Constants**: UPPER_SNAKE_CASE (MAX_CREDITS)
- **Types/Interfaces**: PascalCase (UserProfile, SessionStatus)
- **API Routes**: kebab-case (/api/user-skills)
- **Database Tables**: PascalCase (Users, UserSkills)
