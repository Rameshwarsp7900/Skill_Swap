# 🗺️ Supabase Dashboard Navigation Guide

## Dashboard Layout

When you open your Supabase project, you'll see:

```
┌─────────────────────────────────────────────────────────────┐
│  🏠 Supabase Logo          [Project: kiro]    👤 Your Name  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  LEFT SIDEBAR              MAIN CONTENT AREA                 │
│  ═══════════              ═══════════════════                │
│                                                               │
│  🏠 Home                   [Your project dashboard]          │
│  📊 Table Editor          ← Click here for Step 4.5         │
│  🔐 Authentication                                           │
│  💾 Database                                                 │
│    └─ Replication         ← Click here for Step 6          │
│  📁 Storage               ← Click here for Step 5           │
│  </> SQL Editor           ← Click here for Step 4           │
│  📡 Edge Functions                                           │
│  ⚙️  Settings             ← Click here for Step 2          │
│    └─ API                                                    │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Step-by-Step Navigation

### 📍 Step 2: Get API Keys
```
Click: ⚙️ Settings (bottom of left sidebar)
  └─ Click: API
      └─ You'll see:
          • Project URL
          • API Keys (anon, service_role)
```

### 📍 Step 4: Run SQL Migration
```
Click: </> SQL Editor (left sidebar)
  └─ Click: "New query" button (top right)
      └─ Paste your SQL
          └─ Click: "Run" button (bottom right)
```

### 📍 Step 4.5: Verify Tables
```
Click: 📊 Table Editor (left sidebar)
  └─ You should see list of tables:
      • chat_messages
      • conversations
      • message_reactions
      • typing_indicators
      • user_presence
```

### 📍 Step 5: Create Storage Bucket
```
Click: 📁 Storage (left sidebar)
  └─ Click: "Create a new bucket" button
      └─ Fill form:
          • Name: chat-attachments
          • Public: ON
          └─ Click: "Create bucket"
              └─ Click on bucket name
                  └─ Click: "Policies" tab
                      └─ Click: "New Policy"
```

### 📍 Step 6: Enable Realtime
```
Click: 💾 Database (left sidebar)
  └─ Click: Replication (in submenu)
      └─ Find each table and toggle ON:
          • chat_messages → Toggle ON
          • message_reactions → Toggle ON
          • typing_indicators → Toggle ON
          • user_presence → Toggle ON
          • conversations → Toggle ON
```

## 🎨 Visual Indicators

### What to Look For:

**✅ Success Messages:**
- Green checkmark icon
- "Success. No rows returned" (after SQL)
- "Policy created successfully"
- Green toggle switches (for Realtime)

**❌ Error Messages:**
- Red X icon
- "Error" in red text
- Check the error message for details

**⏳ Loading:**
- Spinning circle
- "Loading..." text
- Gray/disabled buttons

## 🔍 Finding Your Project ID

Your Project ID is in the URL:
```
https://supabase.com/dashboard/project/abcdefghijk
                                        ^^^^^^^^^^^
                                        This is your Project ID
```

Your Supabase URL will be:
```
https://abcdefghijk.supabase.co
       ^^^^^^^^^^^
       Same Project ID
```

## 📋 Quick Actions

### Copy API Keys:
1. Settings → API
2. Click "Copy" button next to each key
3. Paste in `.env` file

### View Tables:
1. Table Editor
2. Click any table name to see data
3. Click "Insert row" to add test data

### View Storage Files:
1. Storage
2. Click bucket name
3. See uploaded files
4. Click file to get public URL

### Run SQL:
1. SQL Editor
2. New query
3. Paste SQL
4. Run

### Check Realtime:
1. Database → Replication
2. Look for green toggles
3. If gray, click to enable

## 🎯 Common Tasks

### Task: "I need to see my tables"
→ Click: 📊 Table Editor

### Task: "I need to run SQL"
→ Click: </> SQL Editor

### Task: "I need my API keys"
→ Click: ⚙️ Settings → API

### Task: "I need to create storage"
→ Click: 📁 Storage

### Task: "I need to enable realtime"
→ Click: 💾 Database → Replication

## 🆘 Troubleshooting Navigation

### Can't find SQL Editor?
- Look for `</>` icon in left sidebar
- It's between Storage and Edge Functions

### Can't find Replication?
- Click "Database" first (💾 icon)
- Then look for "Replication" in the submenu that appears

### Can't find API settings?
- Scroll to bottom of left sidebar
- Click ⚙️ Settings (gear icon)
- Then click "API" in the submenu

### Tables not showing?
- Make sure you ran the SQL migration
- Check SQL Editor for any error messages
- Try refreshing the page

## 📱 Mobile Tip

If using Supabase on mobile/tablet:
- Left sidebar may be hidden
- Click ☰ (hamburger menu) to show sidebar
- Some features work better on desktop

---

**Pro Tip:** Keep the Supabase dashboard open in one browser tab and VS Code in another window for easy switching!
