# SkillSwap - Skill Exchange Platform

A full-stack marketplace platform where users can exchange skills without money using a credit-based barter system.

## 🌟 Features

- **Credit-Based System**: Earn credits by teaching, spend them learning
- **Location-Based Matching**: Find people nearby or connect remotely
- **Video Verification**: Check-in/check-out system with photo verification
- **Real-time Messaging**: Socket.io powered chat system
- **Reviews & Ratings**: Build reputation through honest feedback
- **Trust & Safety**: ID verification, skill verification, reporting system
- **Gamification**: Badges, streaks, and achievements
- **Mobile Apps**: React Native apps for iOS and Android

## 🏗️ Project Structure

```
skillswap/
├── apps/
│   ├── web/              # Next.js web application
│   ├── mobile/           # React Native mobile app
│   └── api/              # Express.js backend API
├── packages/
│   ├── shared/           # Shared types and utilities
│   ├── ui/               # Shared UI components
│   └── database/         # Prisma schema and migrations
└── docs/                 # Documentation
```

## 🚀 Tech Stack

### Frontend (Web)
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **API Client**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod
- **Real-time**: Socket.io client

### Backend
- **Runtime**: Node.js 20 LTS
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL 15+
- **ORM**: Prisma
- **Authentication**: JWT + bcrypt
- **Real-time**: Socket.io
- **File Upload**: Multer + AWS S3

### Mobile
- **Framework**: React Native with Expo
- **Navigation**: React Navigation 6
- **State**: Zustand
- **Maps**: React Native Maps

## 📦 Installation

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- npm or yarn

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/skillswap.git
cd skillswap
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**

Create `.env` files in each app directory:

**apps/api/.env**
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/skillswap"
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-key"
PORT=8080
FRONTEND_URL="http://localhost:3000"
AWS_ACCESS_KEY_ID="your-aws-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret"
AWS_S3_BUCKET="skillswap-uploads"
AWS_REGION="us-east-1"
SENDGRID_API_KEY="your-sendgrid-key"
FROM_EMAIL="noreply@skillswap.com"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

**apps/web/.env.local**
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_SOCKET_URL=http://localhost:8080
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-key
```

4. **Set up the database**
```bash
cd packages/database
npx prisma migrate dev
npx prisma db seed
```

5. **Start development servers**

In separate terminals:

```bash
# Backend API
cd apps/api
npm run dev

# Web frontend
cd apps/web
npm run dev

# Mobile app (optional)
cd apps/mobile
npm start
```

## 🎨 Design System

### Colors
- **Primary**: #6C5CE7 (Electric Purple)
- **Secondary**: #FF6B9D (Hot Pink)
- **Accent**: #00D4AA (Turquoise)
- **Success**: #00E096
- **Warning**: #FFB800
- **Error**: #FF5757

### Typography
- **Body**: Inter
- **Headings**: Space Grotesk

### Spacing
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px

## 📱 Key Pages

### Public Pages
- **Landing Page** (`/`) - Hero, features, how it works
- **Login** (`/login`) - User authentication
- **Register** (`/register`) - New user signup

### Protected Pages
- **Dashboard** (`/dashboard`) - Overview, upcoming sessions, requests
- **Discover** (`/discover`) - Search and browse users
- **Profile** (`/profile/:id`) - User profile view
- **Sessions** (`/sessions`) - Manage sessions
- **Messages** (`/messages`) - Real-time chat
- **Credits** (`/credits`) - Credit balance and transactions

## 🔐 Authentication Flow

1. User registers with email/password
2. JWT token generated and stored
3. Token sent with each API request
4. Protected routes check for valid token
5. Refresh token rotation for extended sessions

## 💳 Credit System

- New users: 10 starter credits
- 1 credit = 1 hour of teaching/learning
- Earn credits by teaching
- Spend credits by learning
- Credits expire after 12 months
- Max balance: 50 credits

### Credit Bonuses
- Complete 10 sessions: +2 credits
- Get 5-star review: +1 credit
- Referral completes first session: +5 credits
- 7-day streak: +2 credits
- 30-day streak: +5 credits

## 🛡️ Trust & Safety

### Trust Score Calculation
- Base score: 50 points
- Email verified: +5
- ID verified: +15
- Phone verified: +5
- Complete profile: +5
- 5-star review: +2
- Session completed: +1
- Late cancellation: -5
- No-show: -10
- Bad review: -5
- Report filed: -10

### Verification Levels
1. **Email Verification** - Required to browse
2. **ID Verification** - Required to teach
3. **Skill Verification** - Optional, boosts visibility

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-email` - Verify email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Users
- `GET /api/users/me` - Get current user
- `PUT /api/users/me` - Update profile
- `GET /api/users/:userId` - Get user by ID
- `GET /api/users/:userId/stats` - Get user statistics

### Skills
- `GET /api/skills` - Get all skills
- `GET /api/skills/search` - Search skills
- `POST /api/skills/user-skills` - Add user skill
- `GET /api/skills/user-skills/my-skills` - Get my skills
- `PUT /api/skills/user-skills/:id` - Update user skill
- `DELETE /api/skills/user-skills/:id` - Delete user skill

### Sessions
- `POST /api/sessions` - Create session request
- `GET /api/sessions/:sessionId` - Get session details
- `PUT /api/sessions/:sessionId/accept` - Accept session
- `PUT /api/sessions/:sessionId/decline` - Decline session
- `PUT /api/sessions/:sessionId/cancel` - Cancel session
- `POST /api/sessions/:sessionId/checkin` - Check-in to session
- `POST /api/sessions/:sessionId/complete` - Complete session
- `GET /api/sessions/upcoming` - Get upcoming sessions
- `GET /api/sessions/past` - Get past sessions
- `GET /api/sessions/requests` - Get session requests

### Messages
- `GET /api/messages/conversations` - Get conversations
- `GET /api/messages/conversations/:userId/messages` - Get messages
- `POST /api/messages` - Send message
- `PUT /api/messages/:messageId/read` - Mark as read

### Credits
- `GET /api/credits/balance` - Get credit balance
- `GET /api/credits/transactions` - Get transaction history

### Reviews
- `POST /api/reviews` - Submit review
- `GET /api/reviews/users/:userId/reviews` - Get user reviews

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

## 🚢 Deployment

### Backend (Railway)
```bash
railway login
railway link
railway up
```

### Frontend (Vercel)
```bash
vercel login
vercel --prod
```

### Mobile (Expo)
```bash
eas build --platform ios
eas build --platform android
eas submit --platform ios
eas submit --platform android
```

## 📈 Performance Targets

- Page load time: <2 seconds
- API response time (p95): <500ms
- Lighthouse score: 90+
- First Contentful Paint: <1.8s
- Time to Interactive: <3.9s

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Team

Built with ❤️ by the SkillSwap team

## 📞 Support

- Email: support@skillswap.com
- Discord: [Join our community](https://discord.gg/skillswap)
- Documentation: [docs.skillswap.com](https://docs.skillswap.com)

---

**Happy Skill Swapping! 🎉**
