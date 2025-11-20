# 🚀 Supabase Chat Integration - Setup Guide

## 📋 Prerequisites

You have:
- ✅ Supabase project created
- ✅ Database connection string
- ⏳ Need: Supabase API keys

## 🔑 Step 1: Get Your Supabase API Keys

1. **Go to Supabase Dashboard**
   - Visit: https://supabase.com/dashboard
   - Login to your account

2. **Select Your Project**
   - Project ID: `bmoixbertldtswyfdpev`

3. **Get API Keys**
   - Go to **Settings** (⚙️ icon in sidebar)
   - Click **API**
   - Copy these values:
     - **Project URL**: `https://bmoixbertldtswyfdpev.supabase.co`
     - **anon/public key**: Starts with `eyJ...` (long string)
     - **service_role key**: Also starts with `eyJ...` (different from anon)

## 🗄️ Step 2: Set Up Database Schema

1. **Open Supabase SQL Editor**
   - In your Supabase dashboard
   - Click **SQL Editor** in the sidebar
   - Click **New Query**

2. **Run the Schema**
   - Copy the entire contents of `supabase-setup.sql`
   - Paste into the SQL editor
   - Click **Run** or press `Ctrl+Enter`

3. **Verify Tables Created**
   - Go to **Table Editor**
   - You should see these tables:
     - profiles
     - channels
     - channel_members
     - messages
     - message_reactions
     - message_reads
     - typing_indicators

## ⚙️ Step 3: Configure Environment Variables

1. **Copy the template**
   ```bash
   cp apps/web/.env.supabase apps/web/.env.local
   ```

2. **Edit `apps/web/.env.local`**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://bmoixbertldtswyfdpev.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key_here
   DATABASE_URL=postgresql://postgres:bmHY@P2yh7@.Z57@db.bmoixbertldtswyfdpev.supabase.co:5432/postgres
   ```

3. **Replace placeholders** with your actual keys from Step 1

## 📦 Step 4: Install Dependencies

```bash
cd apps/web
npm install @supabase/auth-helpers-nextjs @supabase/supabase-js zustand date-fns
```

## 🔐 Step 5: Enable Authentication

1. **In Supabase Dashboard**
   - Go to **Authentication** → **Providers**
   - Enable **Email** provider
   - (Optional) Enable OAuth providers (Google, GitHub, etc.)

2. **Configure Email Templates** (Optional)
   - Go to **Authentication** → **Email Templates**
   - Customize signup/reset password emails

## 🔄 Step 6: Enable Realtime

1. **In Supabase Dashboard**
   - Go to **Database** → **Replication**
   - Enable replication for these tables:
     - ✅ messages
     - ✅ typing_indicators
     - ✅ profiles
     - ✅ message_reactions

2. **Or run this SQL**:
   ```sql
   ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
   ALTER PUBLICATION supabase_realtime ADD TABLE public.typing_indicators;
   ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
   ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
   ```

## 🧪 Step 7: Test the Setup

1. **Create a test user**
   - Go to **Authentication** → **Users**
   - Click **Add user**
   - Enter email and password
   - Click **Create user**

2. **Verify profile created**
   - Go to **Table Editor** → **profiles**
   - You should see the new user's profile

3. **Test database connection**
   ```bash
   # From project root
   npm run test:supabase
   ```

## 🚀 Step 8: Run the Application

1. **Start the development server**
   ```bash
   cd apps/web
   npm run dev
   ```

2. **Open in browser**
   - Visit: http://localhost:3000
   - Try logging in with your test user

## 📊 What Gets Created

### **Database Tables**
- `profiles` - User profiles (extends auth.users)
- `channels` - Chat channels/rooms
- `channel_members` - Channel membership
- `messages` - Chat messages
- `message_reactions` - Emoji reactions
- `message_reads` - Read receipts (fixes "0 messages marked as read")
- `typing_indicators` - Real-time typing status

### **Security**
- ✅ Row Level Security (RLS) enabled on all tables
- ✅ Users can only see messages in their channels
- ✅ Users can only update their own data
- ✅ Proper authentication required for all operations

### **Features**
- ✅ Real-time messaging
- ✅ Typing indicators
- ✅ Read receipts
- ✅ Message reactions
- ✅ File uploads (via Supabase Storage)
- ✅ User presence (online/offline)
- ✅ Channel management
- ✅ Direct messages

## 🔧 Troubleshooting

### **Can't connect to database**
- Check your DATABASE_URL is correct
- Verify your IP is allowed in Supabase (Settings → Database → Connection Pooling)
- Try using the connection pooler URL instead

### **Authentication not working**
- Verify NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set
- Check that Email provider is enabled in Supabase
- Clear browser cookies and try again

### **Realtime not working**
- Verify tables are added to replication (Step 6)
- Check browser console for WebSocket errors
- Ensure anon key has proper permissions

### **RLS errors**
- Check that policies are created (run supabase-setup.sql again)
- Verify user is authenticated
- Check browser console for specific policy errors

## 📝 Next Steps

Once setup is complete:
1. ✅ Database schema created
2. ✅ Authentication configured
3. ✅ Realtime enabled
4. ⏳ Create modular chat components
5. ⏳ Integrate with SkillSwap
6. ⏳ Add meeting scheduling
7. ⏳ Deploy to production

## 🆘 Need Help?

**Provide me with:**
1. Your Supabase anon key
2. Any error messages you see
3. Screenshots of issues

**I'll help you:**
- Complete the setup
- Fix any errors
- Create all the chat components
- Integrate with your existing SkillSwap app

---

**Ready to proceed once you provide the Supabase API keys!** 🚀