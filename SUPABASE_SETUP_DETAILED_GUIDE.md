# 🚀 Supabase Setup - Detailed Step-by-Step Guide

## Step 1: Create Supabase Project

### 1.1 Go to Supabase Website
1. Open your browser and go to: **https://supabase.com**
2. Click the **"Start your project"** button (green button on homepage)
3. If you don't have an account:
   - Click **"Sign Up"**
   - Sign up with GitHub, Google, or Email
4. If you have an account, click **"Sign In"**

### 1.2 Create New Project
1. After logging in, you'll see your dashboard
2. Click the **"New Project"** button (green button with + icon)
3. You'll see a form with these fields:

**Fill in the form:**
- **Organization**: Select your organization (or create one if first time)
- **Name**: Type `kiro` (or `SkillSwap`)
- **Database Password**: Type `bmHY@P2yh7@.Z57` (SAVE THIS PASSWORD!)
- **Region**: Choose closest to you (e.g., "US East" or "Europe West")
- **Pricing Plan**: Select **"Free"** (sufficient for development)

4. Click **"Create new project"** button at the bottom
5. Wait 2-3 minutes while Supabase sets up your database
6. You'll see a progress indicator - don't close the page!

---

## Step 2: Get Your API Keys

### 2.1 Navigate to API Settings
1. Once your project is ready, you'll see the project dashboard
2. On the left sidebar, click the **⚙️ Settings** icon (gear icon at bottom)
3. In the Settings menu, click **"API"**

### 2.2 Copy Your Keys
You'll see a page with your API credentials. Copy these values:

**Project URL:**
- Look for "Project URL" section
- Copy the URL (looks like: `https://abcdefghijk.supabase.co`)
- This is your `SUPABASE_URL`

**API Keys:**
- Scroll down to "Project API keys" section
- You'll see two keys:

**1. anon public key:**
- Click the **"Copy"** button next to `anon` `public`
- This is your `SUPABASE_ANON_KEY`
- Starts with `eyJ...`

**2. service_role key:**
- Click **"Reveal"** button next to `service_role` `secret`
- Click the **"Copy"** button
- This is your `SUPABASE_SERVICE_ROLE_KEY`
- Starts with `eyJ...`
- ⚠️ **KEEP THIS SECRET!** Never commit to Git!

---

## Step 3: Configure Environment Variables

### 3.1 Update Root .env File
1. Open your project in VS Code
2. Open the `.env` file in the root directory
3. Add these lines (replace with your actual values):

```env
# Node Environment
NODE_ENV=development

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Database (your existing PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/kiro"

# JWT Secret (your existing)
JWT_SECRET="your-jwt-secret"
```

### 3.2 Create apps/web/.env.local
1. Navigate to `apps/web/` folder
2. Create a new file named `.env.local`
3. Add these lines:

```env
NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3.3 Create apps/api/.env
1. Navigate to `apps/api/` folder
2. Create or update the `.env` file
3. Add these lines:

```env
SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Step 4: Run Database Migration

### 4.1 Open SQL Editor
1. Go back to your Supabase project dashboard
2. On the left sidebar, click **"SQL Editor"** (icon looks like `</>`)
3. You'll see the SQL Editor interface

### 4.2 Create New Query
1. Click the **"New query"** button (top right, blue button)
2. You'll see an empty SQL editor

### 4.3 Copy Migration SQL
1. In VS Code, open the file: `supabase-skillswap-chat-migration.sql`
2. Press `Ctrl+A` (Windows) or `Cmd+A` (Mac) to select all
3. Press `Ctrl+C` (Windows) or `Cmd+C` (Mac) to copy

### 4.4 Paste and Run
1. Go back to Supabase SQL Editor in your browser
2. Click in the SQL editor area
3. Press `Ctrl+V` (Windows) or `Cmd+V` (Mac) to paste
4. Click the **"Run"** button (bottom right, green button)
5. Wait for execution (should take 2-5 seconds)
6. You should see: **"Success. No rows returned"** ✅

### 4.5 Verify Tables Created
1. On the left sidebar, click **"Table Editor"** (icon looks like a table grid)
2. You should see these tables:
   - ✅ chat_messages
   - ✅ conversations
   - ✅ message_reactions
   - ✅ typing_indicators
   - ✅ user_presence

If you see all 5 tables, migration was successful! 🎉

---

## Step 5: Create Storage Bucket

### 5.1 Navigate to Storage
1. On the left sidebar, click **"Storage"** (icon looks like a folder)
2. You'll see the Storage dashboard

### 5.2 Create New Bucket
1. Click **"Create a new bucket"** button (green button)
2. A modal will appear with a form

**Fill in the form:**
- **Name**: Type `chat-attachments`
- **Public bucket**: Toggle **ON** (switch should be green)
- **File size limit**: Leave default or set to `10 MB`
- **Allowed MIME types**: Leave empty (we'll handle in code)

3. Click **"Create bucket"** button
4. You should see `chat-attachments` bucket in the list

### 5.3 Configure Bucket Policies
1. Click on the `chat-attachments` bucket
2. Click the **"Policies"** tab at the top
3. Click **"New Policy"** button

**Create Policy 1: Public Read**
1. Click **"Create policy"**
2. Select **"For full customization"**
3. Fill in:
   - **Policy name**: `Public read access`
   - **Allowed operation**: Check **SELECT**
   - **Target roles**: Select **public**
4. In the **USING expression** box, paste:
```sql
bucket_id = 'chat-attachments'
```
5. Click **"Review"** then **"Save policy"**

**Create Policy 2: Authenticated Upload**
1. Click **"New Policy"** again
2. Click **"Create policy"**
3. Select **"For full customization"**
4. Fill in:
   - **Policy name**: `Authenticated users can upload`
   - **Allowed operation**: Check **INSERT**
   - **Target roles**: Select **authenticated**
5. In the **WITH CHECK expression** box, paste:
```sql
bucket_id = 'chat-attachments'
```
6. Click **"Review"** then **"Save policy"**

---

## Step 6: Enable Realtime

### 6.1 Navigate to Replication
1. On the left sidebar, click **"Database"**
2. Click **"Replication"** in the submenu
3. You'll see a list of tables

### 6.2 Enable Realtime for Tables
Find and enable realtime for these tables:

1. **chat_messages**
   - Find `chat_messages` in the list
   - Toggle the switch to **ON** (should turn green)

2. **message_reactions**
   - Find `message_reactions` in the list
   - Toggle the switch to **ON**

3. **typing_indicators**
   - Find `typing_indicators` in the list
   - Toggle the switch to **ON**

4. **user_presence**
   - Find `user_presence` in the list
   - Toggle the switch to **ON**

5. **conversations**
   - Find `conversations` in the list
   - Toggle the switch to **ON**

All 5 tables should have green toggles now! ✅

---

## Step 7: Test Connection

### 7.1 Install Dependencies (if needed)
Open terminal in VS Code and run:
```bash
npm install
```

### 7.2 Run Test Script
In the terminal, run:
```bash
node test-supabase-connection.js
```

### 7.3 Expected Output
You should see:
```
🔍 Testing Supabase Connection...

📡 Connecting to: https://your-project.supabase.co

1️⃣ Testing database connection...
✅ Database connection successful!

2️⃣ Testing storage connection...
✅ Storage connection successful!
   Buckets: chat-attachments

3️⃣ Testing realtime connection...
✅ Realtime connection successful!

🎉 All tests passed! Supabase is configured correctly.
```

If you see all ✅ checkmarks, you're done! 🎉

---

## Troubleshooting

### ❌ Error: "Missing Supabase environment variables"
**Solution:**
- Make sure you added the keys to `.env` file
- Restart your terminal
- Run the test again

### ❌ Error: "relation does not exist"
**Solution:**
- Go back to Step 4 and run the SQL migration
- Make sure you clicked "Run" in SQL Editor
- Check Table Editor to verify tables exist

### ❌ Error: "Invalid API key"
**Solution:**
- Go back to Step 2 and copy the keys again
- Make sure you copied the full key (starts with `eyJ`)
- Check for extra spaces in `.env` file
- Keys should be in quotes: `"eyJ..."`

### ❌ Error: "Bucket not found"
**Solution:**
- Go back to Step 5 and create the bucket
- Make sure it's named exactly `chat-attachments`
- Check that it's set to Public

### ❌ Realtime not working
**Solution:**
- Go to Database → Replication
- Make sure all 5 tables have realtime enabled (green toggle)
- Wait 30 seconds and try again

---

## Quick Reference

### Your Supabase Dashboard URLs
- **Project Dashboard**: https://supabase.com/dashboard/project/YOUR_PROJECT_ID
- **SQL Editor**: https://supabase.com/dashboard/project/YOUR_PROJECT_ID/sql
- **Table Editor**: https://supabase.com/dashboard/project/YOUR_PROJECT_ID/editor
- **Storage**: https://supabase.com/dashboard/project/YOUR_PROJECT_ID/storage/buckets
- **API Settings**: https://supabase.com/dashboard/project/YOUR_PROJECT_ID/settings/api

### Files You Modified
- ✅ `.env` (root)
- ✅ `apps/web/.env.local`
- ✅ `apps/api/.env`

### What You Created in Supabase
- ✅ Project named "kiro"
- ✅ 5 database tables
- ✅ 1 storage bucket
- ✅ Realtime enabled
- ✅ Storage policies

---

## Next Steps

After successful setup:
1. ✅ Supabase project created
2. ✅ API keys configured
3. ✅ Database migrated
4. ✅ Storage bucket created
5. ✅ Realtime enabled
6. ✅ Connection tested

**You're ready to continue with Phase A implementation!** 🚀

Would you like me to:
- Continue with Task 3.1 (Create chat subscription hooks)
- Start Phase B (UI/UX modernization)
- Start Phase C (Bug fixes)

Let me know and I'll continue! 💪
