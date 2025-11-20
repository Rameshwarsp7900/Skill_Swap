# ✅ Supabase Setup Checklist

Use this checklist to track your progress:

## 📋 Setup Steps

### Step 1: Create Supabase Project
- [ ] Go to https://supabase.com
- [ ] Sign in or create account
- [ ] Click "New Project"
- [ ] Name: `kiro`
- [ ] Password: `bmHY@P2yh7@.Z57`
- [ ] Region: Choose closest to you
- [ ] Plan: Free
- [ ] Click "Create new project"
- [ ] Wait 2-3 minutes for setup

### Step 2: Get API Keys
- [ ] Click Settings (⚙️) in left sidebar
- [ ] Click "API"
- [ ] Copy "Project URL" → This is your `SUPABASE_URL`
- [ ] Copy "anon public" key → This is your `SUPABASE_ANON_KEY`
- [ ] Reveal and copy "service_role" key → This is your `SUPABASE_SERVICE_ROLE_KEY`

### Step 3: Configure Environment Variables
- [ ] Open `.env` file in root directory
- [ ] Replace `YOUR_PROJECT_ID` with your actual project ID
- [ ] Replace `YOUR_ANON_KEY` with your anon key
- [ ] Replace `YOUR_SERVICE_ROLE_KEY` with your service role key
- [ ] Create `apps/web/.env.local` with NEXT_PUBLIC variables
- [ ] Create `apps/api/.env` with SUPABASE variables

### Step 4: Run Database Migration
- [ ] Click "SQL Editor" in left sidebar
- [ ] Click "New query"
- [ ] Open `supabase-skillswap-chat-migration.sql` in VS Code
- [ ] Copy all content (Ctrl+A, Ctrl+C)
- [ ] Paste in Supabase SQL Editor (Ctrl+V)
- [ ] Click "Run" button
- [ ] See "Success. No rows returned" message
- [ ] Click "Table Editor" to verify 5 tables created

### Step 5: Create Storage Bucket
- [ ] Click "Storage" in left sidebar
- [ ] Click "Create a new bucket"
- [ ] Name: `chat-attachments`
- [ ] Toggle "Public bucket" ON
- [ ] Click "Create bucket"
- [ ] Click on bucket → "Policies" tab
- [ ] Create "Public read access" policy
- [ ] Create "Authenticated users can upload" policy

### Step 6: Enable Realtime
- [ ] Click "Database" in left sidebar
- [ ] Click "Replication"
- [ ] Enable realtime for `chat_messages` (toggle ON)
- [ ] Enable realtime for `message_reactions` (toggle ON)
- [ ] Enable realtime for `typing_indicators` (toggle ON)
- [ ] Enable realtime for `user_presence` (toggle ON)
- [ ] Enable realtime for `conversations` (toggle ON)

### Step 7: Test Connection
- [ ] Open terminal in VS Code
- [ ] Run: `npm install` (if needed)
- [ ] Run: `node test-supabase-connection.js`
- [ ] See all ✅ checkmarks
- [ ] See "All tests passed!" message

## 🎯 Verification

After completing all steps, you should have:

✅ Supabase project created and running
✅ 3 environment files configured with API keys
✅ 5 database tables created (chat_messages, conversations, message_reactions, typing_indicators, user_presence)
✅ 1 storage bucket created (chat-attachments)
✅ 2 storage policies configured
✅ Realtime enabled for all 5 tables
✅ Connection test passing

## 📸 Screenshots to Help You

### Where to find SQL Editor:
```
Left Sidebar → SQL Editor (</> icon)
```

### Where to find Table Editor:
```
Left Sidebar → Table Editor (grid icon)
```

### Where to find Storage:
```
Left Sidebar → Storage (folder icon)
```

### Where to find Replication:
```
Left Sidebar → Database → Replication
```

### Where to find API Keys:
```
Left Sidebar → Settings (⚙️) → API
```

## 🆘 Need Help?

If you get stuck:
1. Check `SUPABASE_SETUP_DETAILED_GUIDE.md` for detailed instructions
2. Check the Troubleshooting section
3. Make sure you're logged into the correct Supabase project
4. Verify your internet connection
5. Try refreshing the Supabase dashboard

## ⏭️ After Setup

Once all checkboxes are ✅, you're ready to:
- Continue with Phase A implementation (real-time hooks)
- Start Phase B (UI/UX modernization)
- Start Phase C (bug fixes)

---

**Current Status:** Setup in progress...
**Next:** Follow `SUPABASE_SETUP_DETAILED_GUIDE.md` step by step
