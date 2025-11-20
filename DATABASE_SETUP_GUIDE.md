# 🗄️ SkillSwap Database Setup Guide

## Complete Database Setup and Troubleshooting

This guide will help you set up the PostgreSQL database for SkillSwap from scratch.

## 📋 Database Requirements

- **PostgreSQL**: Version 15 or higher
- **Docker**: (Optional) For containerized database
- **Prisma**: ORM for database management

## 🚀 Fresh Database Setup

### Method 1: Docker (Recommended)

#### Step 1: Remove Old Container (if exists)

```bash
docker stop skillswap-postgres
docker rm skillswap-postgres
```

#### Step 2: Start Fresh PostgreSQL Container

```bash
docker run --name skillswap-postgres \
  -e POSTGRES_DB=skillswap \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:15
```

#### Step 3: Verify Container is Running

```bash
docker ps
```

**Expected Output:**
```
CONTAINER ID   IMAGE         STATUS          PORTS                    NAMES
xxxxx          postgres:15   Up 10 seconds   0.0.0.0:5432->5432/tcp   skillswap-postgres
```

#### Step 4: Test Database Connection

```bash
docker exec skillswap-postgres psql -U postgres -d skillswap -c "SELECT version();"
```

### Method 2: Local PostgreSQL

#### Step 1: Create Database

```bash
createdb skillswap
```

#### Step 2: Create User (if needed)

```bash
psql postgres
```

Then run:
```sql
CREATE USER postgres WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE skillswap TO postgres;
\q
```

## 🔧 Configure Environment Variables

### Create Database .env File

Create `packages/database/.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/skillswap?schema=public"
```

### Create Backend .env File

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

## 📊 Initialize Database Schema

### Step 1: Navigate to Database Package

```bash
cd packages/database
```

### Step 2: Generate Prisma Client

```bash
npx prisma generate
```

**Expected Output:**
```
✔ Generated Prisma Client (v5.22.0) to ./node_modules/@prisma/client
```

### Step 3: Create Database Tables

```bash
npx prisma migrate dev --name init
```

**Expected Output:**
```
Applying migration `20241116_init`
Your database is now in sync with your schema.
```

This creates 15 tables:
- User
- Skill
- UserSkill
- Session
- Message
- Transaction
- Review
- Notification
- Availability
- Verification
- Report
- BlockedUser
- Badge
- UserBadge
- Favorite
- Streak

### Step 4: Seed Sample Data

```bash
npx prisma db seed
```

**Expected Output:**
```
🌱 Seeding database...
✅ Created 15 skills
✅ Created 3 users
✅ Created user skills
✅ Created 4 badges
🎉 Database seeded successfully!
```

### Step 5: Verify Data

```bash
# Check users
docker exec skillswap-postgres psql -U postgres -d skillswap -c 'SELECT COUNT(*) FROM "User";'

# Check skills
docker exec skillswap-postgres psql -U postgres -d skillswap -c 'SELECT COUNT(*) FROM "Skill";'
```

**Expected Output:**
```
count: 3 (users)
count: 15 (skills)
```

## 🔍 Verify Database Setup

### Check All Tables

```bash
docker exec skillswap-postgres psql -U postgres -d skillswap -c "\dt"
```

**Expected Output:**
```
List of relations
Schema | Name           | Type  | Owner
-------|----------------|-------|----------
public | User           | table | postgres
public | Skill          | table | postgres
public | UserSkill      | table | postgres
public | Session        | table | postgres
public | Message        | table | postgres
... (15 tables total)
```

### Check Sample Users

```bash
docker exec skillswap-postgres psql -U postgres -d skillswap -c "SELECT email FROM \`"User\`";"
```

**Expected Output:**
```
email
-------------------
sarah@example.com
mike@example.com
emma@example.com
```

### Check Sample Skills

```bash
docker exec skillswap-postgres psql -U postgres -d skillswap -c "SELECT name FROM \`"Skill\`" LIMIT 5;"
```

**Expected Output:**
```
name
-------------------
Graphic Design
Photography
Video Editing
Web Development
Mobile App Development
```

## 🧪 Test Database Connection from Backend

### Step 1: Start Backend

```bash
cd apps/api
npm run dev
```

### Step 2: Test Health Endpoint

```bash
curl http://localhost:8080/health
```

**Expected Response:**
```json
{"status":"ok","timestamp":"2024-11-16T..."}
```

### Step 3: Test Login

**PowerShell:**
```powershell
$body = @{email='sarah@example.com';password='password123'} | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -Body $body -ContentType 'application/json'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "jwt-token-here"
  },
  "message": "Login successful"
}
```

## 🔄 Reset Database (If Needed)

If you need to start fresh:

### Complete Reset

```bash
cd packages/database

# Reset database (deletes all data)
npx prisma migrate reset --force

# This will automatically:
# 1. Drop all tables
# 2. Run migrations
# 3. Run seed script
```

### Manual Reset

```bash
# 1. Drop and recreate database
docker exec skillswap-postgres psql -U postgres -c "DROP DATABASE IF EXISTS skillswap;"
docker exec skillswap-postgres psql -U postgres -c "CREATE DATABASE skillswap;"

# 2. Run migrations
cd packages/database
npx prisma migrate deploy

# 3. Seed data
npx prisma db seed
```

## 🐛 Common Database Issues

### Issue 1: "Can't reach database server"

**Cause:** PostgreSQL is not running

**Solution:**
```bash
# Check if Docker container is running
docker ps

# Start container if stopped
docker start skillswap-postgres

# Or create new container
docker run --name skillswap-postgres -e POSTGRES_DB=skillswap -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15
```

### Issue 2: "Table does not exist"

**Cause:** Migrations not run

**Solution:**
```bash
cd packages/database
npx prisma migrate dev --name init
```

### Issue 3: "No users found" or "Login failed"

**Cause:** Database not seeded

**Solution:**
```bash
cd packages/database
npx prisma db seed
```

### Issue 4: "Prisma Client not generated"

**Cause:** Prisma Client needs to be generated after schema changes

**Solution:**
```bash
cd packages/database
npx prisma generate
```

### Issue 5: "Port 5432 already in use"

**Cause:** Another PostgreSQL instance is running

**Solution:**
```bash
# Stop other PostgreSQL instances
# Windows
net stop postgresql-x64-15

# Or use different port
docker run --name skillswap-postgres -p 5433:5432 ...
# Then update DATABASE_URL to use port 5433
```

### Issue 6: "Password authentication failed"

**Cause:** Wrong credentials in DATABASE_URL

**Solution:**
Verify your DATABASE_URL matches your PostgreSQL setup:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/skillswap?schema=public"
                          ^^^^^^^^ ^^^^^^^^
                          username password
```

## 📊 Database Schema Overview

### Core Tables

#### User Table
- Stores user accounts and profiles
- Fields: email, passwordHash, fullName, location, credits, trustScore
- Relationships: UserSkills, Sessions, Messages, Reviews

#### Skill Table
- Master catalog of available skills
- Fields: name, slug, category, description
- Categories: Creative, Technical, Business, Languages, Lifestyle, Academic

#### UserSkill Table
- Junction table linking users to skills
- Fields: userId, skillId, skillType (OFFERING/SEEKING), proficiencyLevel
- Relationships: User, Skill

#### Session Table
- Skill exchange sessions
- Fields: teacherId, learnerId, scheduledAt, status, credits
- Status: REQUESTED, ACCEPTED, IN_PROGRESS, COMPLETED, CANCELLED

#### Message Table
- Real-time messages between users
- Fields: senderId, receiverId, messageText, messageType, readAt
- Types: TEXT, IMAGE, FILE

#### Transaction Table
- Credit transaction history
- Fields: fromUserId, toUserId, creditsAmount, transactionType
- Types: SESSION_COMPLETE, PURCHASE, BONUS, REFUND

## 🎯 Sample Data

After seeding, you'll have:

### Users (3)
1. **Sarah Johnson** (sarah@example.com)
   - Graphic Designer
   - 15 credits
   - Offering: Graphic Design
   - Seeking: Guitar

2. **Mike Chen** (mike@example.com)
   - Guitar Teacher
   - 20 credits
   - Offering: Guitar
   - Seeking: Web Development

3. **Emma Williams** (emma@example.com)
   - Web Developer
   - 12 credits
   - Offering: Web Development
   - Seeking: Spanish

### Skills (15)
- Creative: Graphic Design, Photography, Video Editing
- Technical: Web Development, Mobile Development, Data Science
- Business: Digital Marketing, Business Strategy
- Languages: Spanish, French
- Lifestyle: Guitar, Cooking, Yoga
- Academic: Mathematics, Physics

### Badges (4)
- First Session
- 10 Sessions
- 5-Star Teacher
- Verified Expert

## 🛠️ Database Management Tools

### Prisma Studio (GUI)

View and edit database data in a web interface:

```bash
cd packages/database
npx prisma studio
```

Opens at: http://localhost:5555

### Direct SQL Queries

```bash
# Connect to database
docker exec -it skillswap-postgres psql -U postgres -d skillswap

# Run queries
SELECT * FROM "User";
SELECT * FROM "Skill";
\q  # Exit
```

### Backup Database

```bash
docker exec skillswap-postgres pg_dump -U postgres skillswap > backup.sql
```

### Restore Database

```bash
docker exec -i skillswap-postgres psql -U postgres skillswap < backup.sql
```

## 📈 Database Performance

### Indexes

The schema includes indexes on:
- User: email, location, verificationStatus, trustScore
- Skill: category, slug
- UserSkill: userId, skillId, skillType
- Session: teacherId, learnerId, status, scheduledAt
- Message: senderId, receiverId, createdAt

### Connection Pooling

Prisma automatically manages connection pooling with default settings:
- Max connections: 10
- Timeout: 10 seconds

## ✅ Verification Steps

After setup, verify everything works:

1. **Check Docker Container:**
   ```bash
   docker ps | grep skillswap-postgres
   ```

2. **Check Tables:**
   ```bash
   docker exec skillswap-postgres psql -U postgres -d skillswap -c "\dt"
   ```

3. **Check User Count:**
   ```bash
   docker exec skillswap-postgres psql -U postgres -d skillswap -c 'SELECT COUNT(*) FROM "User";'
   ```
   Should return: **3**

4. **Check Skill Count:**
   ```bash
   docker exec skillswap-postgres psql -U postgres -d skillswap -c 'SELECT COUNT(*) FROM "Skill";'
   ```
   Should return: **15**

5. **Test Backend Connection:**
   ```bash
   curl http://localhost:8080/health
   ```

6. **Test Login:**
   ```powershell
   $body = @{email='sarah@example.com';password='password123'} | ConvertTo-Json
   Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -Body $body -ContentType 'application/json'
   ```

## 🎉 Success Criteria

Your database is correctly set up if:

- ✅ Docker container is running
- ✅ 15 tables exist in the database
- ✅ 3 users are seeded
- ✅ 15 skills are seeded
- ✅ Backend can connect to database
- ✅ Login API returns success with token
- ✅ Prisma Studio can open the database

## 📞 Support

If you still have issues:

1. Check all environment variables are set correctly
2. Ensure PostgreSQL is running (docker ps)
3. Verify DATABASE_URL format
4. Check backend logs for errors
5. Try complete reset: `npx prisma migrate reset --force`

---

**Database Status**: ✅ **READY**

**Test Accounts**:
- sarah@example.com / password123
- mike@example.com / password123
- emma@example.com / password123

**Last Updated**: November 16, 2024