# SkillSwap - Quick Start Guide

Get up and running with SkillSwap in 5 minutes!

## Prerequisites

- Node.js 20+ installed
- PostgreSQL 15+ installed and running
- Git installed

## Quick Setup

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/skillswap.git
cd skillswap
npm install
```

### 2. Setup Database

```bash
# Create database
createdb skillswap

# Or use Docker
docker run --name skillswap-db -e POSTGRES_DB=skillswap -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15
```

### 3. Configure Environment

**Backend** - Create `apps/api/.env`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/skillswap"
JWT_SECRET="your-secret-key-min-32-characters-long"
JWT_REFRESH_SECRET="another-secret-key-for-refresh"
PORT=8080
FRONTEND_URL="http://localhost:3000"
```

**Frontend** - Create `apps/web/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_SOCKET_URL=http://localhost:8080
NEXTAUTH_SECRET="your-nextauth-secret-key"
```

### 4. Initialize Database

```bash
cd packages/database
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
cd ../..
```

### 5. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd apps/api
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd apps/web
npm run dev
```

### 6. Open Your Browser

Visit `http://localhost:3000`

## Test Accounts

After seeding, you can login with:

```
Email: sarah@example.com
Password: password123

Email: mike@example.com
Password: password123

Email: emma@example.com
Password: password123
```

## What's Next?

1. **Explore the Landing Page** - See the beautiful UI at `http://localhost:3000`
2. **Create an Account** - Click "Sign Up Free" and get 10 starter credits
3. **Browse Skills** - Check out the pre-seeded skills
4. **View Profiles** - See sample user profiles
5. **Test the API** - Visit `http://localhost:8080/health`

## Common Commands

```bash
# Install dependencies
npm install

# Start all services
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Database commands
cd packages/database
npx prisma studio          # Open database GUI
npx prisma migrate dev     # Create new migration
npx prisma db seed         # Seed database
npx prisma generate        # Generate Prisma Client

# Format code
npm run format

# Lint code
npm run lint
```

## Project Structure

```
skillswap/
├── apps/
│   ├── web/              # Next.js frontend (http://localhost:3000)
│   ├── api/              # Express backend (http://localhost:8080)
│   └── mobile/           # React Native app
├── packages/
│   ├── shared/           # Shared types and utilities
│   ├── ui/               # Shared UI components
│   └── database/         # Prisma schema
└── docs/                 # Documentation
```

## Key Features to Try

✅ **User Registration** - Create account with email/password
✅ **Authentication** - Login/logout with JWT tokens
✅ **Profile Management** - View and edit user profiles
✅ **Skills System** - Browse 15+ pre-seeded skills
✅ **Credit System** - Start with 10 free credits
✅ **Session Requests** - Request to learn from others
✅ **Real-time Messaging** - Chat with Socket.io
✅ **Reviews & Ratings** - Rate your learning experiences
✅ **Trust Score** - Build reputation through sessions

## Troubleshooting

### Database Connection Error
```bash
# Check if PostgreSQL is running
pg_isready

# Verify DATABASE_URL in apps/api/.env
```

### Port Already in Use
```bash
# Kill process on port 8080 (Windows)
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Kill process on port 8080 (Mac/Linux)
lsof -ti:8080 | xargs kill -9
```

### Prisma Client Not Found
```bash
cd packages/database
npx prisma generate
```

### Module Not Found
```bash
# From root directory
npm install
```

## Need Help?

- 📖 Read the [Full Documentation](./README.md)
- 🔧 Check the [Setup Guide](./docs/SETUP_GUIDE.md)
- 📊 Review the [Project Summary](./PROJECT_SUMMARY.md)
- 🐛 Open an issue on GitHub
- 💬 Join our Discord community

## Development Tips

1. **Hot Reload** - Both frontend and backend support hot reload
2. **Database GUI** - Use `npx prisma studio` to view/edit data
3. **API Testing** - Use Postman or curl to test endpoints
4. **TypeScript** - Strict mode enabled for better type safety
5. **Linting** - Run `npm run lint` before committing

## What's Included

✅ Complete authentication system
✅ User profile management
✅ Skills catalog (15+ skills)
✅ Credit system with transactions
✅ Session management workflow
✅ Real-time messaging (Socket.io)
✅ Reviews and ratings
✅ Trust and safety features
✅ Beautiful UI with Tailwind CSS
✅ Responsive design
✅ Database with sample data
✅ API documentation
✅ Type-safe with TypeScript

## Next Steps

After getting familiar with the platform:

1. **Customize the Design** - Edit `apps/web/tailwind.config.ts`
2. **Add New Features** - Follow the modular structure
3. **Deploy to Production** - See deployment guide
4. **Build Mobile App** - Start with `apps/mobile`
5. **Add Payment** - Integrate Stripe for credit purchases

---

**Happy Coding! 🚀**

Need more details? Check out the [complete README](./README.md)
