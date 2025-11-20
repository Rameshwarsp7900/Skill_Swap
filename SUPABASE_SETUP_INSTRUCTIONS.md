# Supabase Setup Instructions

## Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Fill in the details:
   - **Project Name**: SkillSwap
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Free tier is sufficient for development

5. Wait for the project to be created (takes ~2 minutes)

## Step 2: Get API Keys

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL**: `https://your-project.supabase.co`
   - **anon public key**: Starts with `eyJ...`
   - **service_role key**: Starts with `eyJ...` (keep this secret!)

## Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env` in the root directory
2. Fill in the Supabase values:

```env
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-public-key"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

3. Also add these to `apps/web/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-public-key"
```

4. And to `apps/api/.env`:

```env
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

## Step 4: Run Database Migrations

1. In your Supabase project dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy and paste the contents of `supabase-complete-setup.sql`
4. Click "Run" to execute the migration
5. Verify tables were created in **Table Editor**

## Step 5: Configure Storage

1. Go to **Storage** in your Supabase dashboard
2. Click "Create a new bucket"
3. Name it: `chat-attachments`
4. Set it to **Public bucket**
5. Click "Create bucket"

6. Click on the bucket → **Policies** → **New Policy**
7. Create two policies:

**Policy 1: Public Read**
```sql
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'chat-attachments');
```

**Policy 2: Authenticated Upload**
```sql
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'chat-attachments' 
  AND auth.role() = 'authenticated'
);
```

## Step 6: Test Connection

Run this test script to verify your Supabase connection:

```bash
node test-supabase-connection.js
```

Or test manually in your browser console:

```javascript
import { supabase } from './apps/web/lib/supabase/client';

// Test connection
const { data, error } = await supabase
  .from('chat_messages')
  .select('count');

console.log('Connection test:', { data, error });
```

## Step 7: Enable Realtime

1. Go to **Database** → **Replication**
2. Find the `chat_messages` table
3. Toggle **Enable Realtime** to ON
4. Do the same for `message_reactions` table

## Troubleshooting

### Error: "Missing Supabase environment variables"
- Make sure you've added all environment variables to `.env` files
- Restart your development servers after adding env vars

### Error: "relation does not exist"
- Run the SQL migration in Supabase SQL Editor
- Check that tables were created in Table Editor

### Error: "JWT expired" or "Invalid API key"
- Verify you copied the correct API keys
- Make sure you're using `anon` key for frontend and `service_role` for backend

### Realtime not working
- Enable Realtime replication for your tables
- Check browser console for WebSocket connection errors
- Verify your Supabase project is not paused (free tier pauses after 7 days of inactivity)

## Next Steps

After completing setup:
1. ✅ Supabase project created
2. ✅ Environment variables configured
3. ✅ Database schema migrated
4. ✅ Storage bucket created
5. ✅ Realtime enabled

You're ready to start using Supabase for chat! 🎉

Continue with Phase A tasks in the implementation plan.
