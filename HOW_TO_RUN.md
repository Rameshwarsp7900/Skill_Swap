# 🚀 SkillSwap - Complete Setup and Run Guide

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20.x or higher ([Download](https://nodejs.org/))
- **PostgreSQL** 15.x or higher OR **Docker** ([Download Docker](https://www.docker.com/))
- **Git** ([Download](https://git-scm.com/))
- **npm** (comes with Node.js)

## 🔧 Step-by-Step Setup

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd skillswap
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install dependencies for all workspaces (web, api, database, shared packages).

### Step 3: Setup Database

#### Option A: Using Docker (Recommended)

1. **Start PostgreSQL Container:**

```bash
docker run --name skillswap-postgres \
  -e POSTGRES_DB=skillswap \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:15
```

2. **Verify Container is Running:**

```bash
docker ps
```

You should see `skillswap-postgres` in the list.

#### Option B: Using Local PostgreSQL

1. **Create Database:**

```bash
createdb skillswap
```

2. **Create User (if needed):**

```sql
CREATE USER postgres WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE skillswap TO postgres;
```

### Step 4: Configure Environment Variables

#### Backend Environment (.env)

Create `apps/api/.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/skillswap?schema=public"
JWT_SECRET="efe2a28c3f041a91d66126b08b021f85028283697af60fe33fc4274763d938ff"
JWT_REFRESH_SECRET="372b9e29c0a53a854a9e2b9ef0eb44108b776125fffe4b0b90d72e184409f48f58fac10a028c40e55aadf0630854659c1ca014155e9a3670210fa246fa66fa35"
JWT_EXPIRES_IN="7d"
PORT=8080
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
SOCKET_SECRET="your-socket-secret"
```

#### Frontend Environment (.env.local)

Create `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_SOCKET_URL=http://localhost:8080
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET="Ab8S1iQXcSr8wrZcDIHXgG0zfBJkUkHypLkrTTpoKLE="
```

#### Database Environment (.env)

Create `packages/database/.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/skillswap?schema=public"
```

### Step 5: Initialize Database

Navigate to the database package:

```bash
cd packages/database
```

#### Generate Prisma Client

```bash
npx prisma generate
```

#### Run Migrations

```bash
npx prisma migrate dev --name init
```

This will create all the necessary tables in your database.

#### Seed the Database

```bash
npx prisma db seed
```

This will populate the database with:
- 15 skills across 6 categories
- 3 sample users
- User skills and relationships
- 4 achievement badges

**Expected Output:**
```
🌱 Seeding database...
✅ Created 15 skills
✅ Created 3 users
✅ Created user skills
✅ Created 4 badges
🎉 Database seeded successfully!
```

Return to root directory:

```bash
cd ../..
```

### Step 6: Start the Application

You need to run two services in separate terminals:

#### Terminal 1: Start Backend API

```bash
cd apps/api
npm run dev
```

**Expected Output:**
```
🚀 Server running on port 8080
📡 Socket.io ready for connections
```

#### Terminal 2: Start Frontend Web

```bash
cd apps/web
npm run dev
```

**Expected Output:**
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
✓ Ready in 4.9s
```

### Step 7: Verify Everything is Running

#### Check Backend Health

Open a browser or use curl:

```bash
curl http://localhost:8080/health
```

**Expected Response:**
```json
{"status":"ok","timestamp":"2024-11-16T..."}
```

#### Check Frontend

Open your browser and navigate to:

```
http://localhost:3000
```

You should see the SkillSwap landing page.

## 🎯 Test Accounts

Use these accounts to login and test the platform:

| Email | Password | Role | Credits |
|-------|----------|------|---------|
| sarah@example.com | password123 | Graphic Designer | 15 |
| mike@example.com | password123 | Guitar Teacher | 20 |
| emma@example.com | password123 | Web Developer | 12 |

## 📱 Available Pages

Once logged in, you can access:

1. **Dashboard** - http://localhost:3000/dashboard
2. **Discover** - http://localhost:3000/discover
3. **Sessions** - http://localhost:3000/sessions
4. **Credits** - http://localhost:3000/credits
5. **Messages** - http://localhost:3000/messages (Real-time chat!)

## 🧪 Testing Real-Time Messaging

1. **Open two browser windows** (or use incognito mode)
2. **Login with different accounts** in each window:
   - Window 1: sarah@example.com / password123
   - Window 2: mike@example.com / password123
3. **Navigate to Messages** in both windows
4. **Start chatting** and observe:
   - ✅ Instant message delivery
   - ✅ Typing indicators
   - ✅ Online status (green dots)
   - ✅ Read receipts (✓ and ✓✓)

## 🔧 Troubleshooting

### Database Connection Error

**Problem:** `Can't reach database server`

**Solution:**
1. Check if PostgreSQL is running:
   ```bash
   docker ps  # For Docker
   # OR
   pg_isready  # For local PostgreSQL
   ```

2. Verify DATABASE_URL in `.env` files

3. Restart the database:
   ```bash
   docker restart skillswap-postgres
   ```

### Port Already in Use

**Problem:** `Port 8080 is already in use`

**Solution:**

**Windows:**
```bash
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
lsof -ti:8080 | xargs kill -9
```

### Prisma Client Not Generated

**Problem:** `Cannot find module '@prisma/client'`

**Solution:**
```bash
cd packages/database
npx prisma generate
```

### Login Failed Error

**Problem:** "Login failed. Please try again"

**Solution:**

1. **Reset and reseed the database:**

```bash
cd packages/database
npx prisma migrate reset --force
npx prisma db seed
cd ../..
```

2. **Restart the backend:**
```bash
# Stop the backend (Ctrl+C in the terminal)
cd apps/api
npm run dev
```

### Module Not Found

**Problem:** `Cannot find module '@skillswap/shared'`

**Solution:**
```bash
# From root directory
npm install
```

## 🔄 Database Management Commands

### View Database in GUI

```bash
cd packages/database
npx prisma studio
```

This opens a GUI at http://localhost:5555 to view and edit data.

### Reset Database

```bash
cd packages/database
npx prisma migrate reset --force
```

### Create New Migration

```bash
cd packages/database
npx prisma migrate dev --name your_migration_name
```

### Reseed Database

```bash
cd packages/database
npx prisma db seed
```

## 🛑 Stopping the Application

### Stop Backend and Frontend

Press `Ctrl+C` in each terminal running the services.

### Stop Docker Container

```bash
docker stop skillswap-postgres
```

### Remove Docker Container (if needed)

```bash
docker rm skillswap-postgres
```

## 🔄 Restarting After Shutdown

1. **Start Database** (if using Docker):
   ```bash
   docker start skillswap-postgres
   ```

2. **Start Backend**:
   ```bash
   cd apps/api
   npm run dev
   ```

3. **Start Frontend**:
   ```bash
   cd apps/web
   npm run dev
   ```

## 📊 Database Schema

The database includes 15 tables:

- **User** - User accounts and profiles
- **Skill** - Master skill catalog
- **UserSkill** - User-skill relationships
- **Session** - Skill exchange sessions
- **Message** - Real-time messages
- **Transaction** - Credit transactions
- **Review** - Session reviews
- **Notification** - User notifications
- **Availability** - User schedules
- **Verification** - ID/skill verification
- **Report** - Safety reports
- **BlockedUser** - User blocking
- **Badge** - Achievement badges
- **UserBadge** - User-badge relationships
- **Favorite** - Favorited users
- **Streak** - Activity streaks

## 🎨 Project Structure

```
skillswap/
├── apps/
│   ├── web/              # Next.js frontend (Port 3000)
│   ├── api/              # Express backend (Port 8080)
│   └── mobile/           # React Native (future)
├── packages/
│   ├── database/         # Prisma schema & migrations
│   ├── shared/           # Shared types & utilities
│   └── ui/               # Shared UI components
└── docs/                 # Documentation
```

## 🚀 Quick Start (TL;DR)

For experienced developers:

```bash
# 1. Install dependencies
npm install

# 2. Start database
docker run --name skillswap-postgres -e POSTGRES_DB=skillswap -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15

# 3. Setup database
cd packages/database
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
cd ../..

# 4. Start backend (Terminal 1)
cd apps/api
npm run dev

# 5. Start frontend (Terminal 2)
cd apps/web
npm run dev

# 6. Open browser
# http://localhost:3000
# Login: sarah@example.com / password123
```

## 📚 Additional Resources

- **API Documentation**: See `API_TESTING.md`
- **Architecture**: See `docs/ARCHITECTURE.md`
- **Features**: See `FEATURES_SHOWCASE.md`
- **Messaging System**: See `MESSAGING_SYSTEM_COMPLETE.md`

## 🆘 Getting Help

If you encounter issues:

1. Check this guide's troubleshooting section
2. Review the error messages carefully
3. Ensure all prerequisites are installed
4. Verify environment variables are set correctly
5. Check that all services are running

## ✅ Verification Checklist

Before reporting issues, verify:

- [ ] Node.js 20+ is installed (`node --version`)
- [ ] PostgreSQL/Docker is running
- [ ] All dependencies installed (`npm install`)
- [ ] Environment files created (`.env`, `.env.local`)
- [ ] Database migrated (`npx prisma migrate dev`)
- [ ] Database seeded (`npx prisma db seed`)
- [ ] Backend running on port 8080
- [ ] Frontend running on port 3000
- [ ] Can access http://localhost:3000
- [ ] Can login with test accounts

## 🎉 Success!

If you can:
- ✅ Access the landing page
- ✅ Login with test accounts
- ✅ See the dashboard
- ✅ Send real-time messages

**Congratulations! SkillSwap is running successfully!** 🚀

---

**Last Updated**: November 16, 2024  
**Version**: 1.0.0  
**Status**: Production Ready