# Migration Scripts

This directory contains scripts for migrating chat data from PostgreSQL to Supabase.

## Scripts

### 1. `migrate-messages-to-supabase.ts`

Migrates existing messages from PostgreSQL to Supabase while maintaining data integrity.

**Features:**
- Batch processing to handle large datasets
- Automatic conversation creation
- Data transformation and validation
- Progress tracking
- Error handling and reporting
- Dry-run mode for testing
- Post-migration verification

**Usage:**

```bash
# Dry run (preview without making changes)
npx tsx scripts/migrate-messages-to-supabase.ts --dry-run

# Actual migration
npx tsx scripts/migrate-messages-to-supabase.ts

# Custom batch size
BATCH_SIZE=50 npx tsx scripts/migrate-messages-to-supabase.ts

# Skip verification
npx tsx scripts/migrate-messages-to-supabase.ts --skip-verification
```

**Environment Variables Required:**
- `DATABASE_URL` - PostgreSQL connection string
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key

### 2. `rollback-supabase-migration.ts`

Clears all migrated data from Supabase, allowing you to retry the migration.

**⚠️ WARNING:** This will delete ALL chat data from Supabase!

**Usage:**

```bash
# Interactive confirmation
npx tsx scripts/rollback-supabase-migration.ts

# Auto-confirm (use with caution!)
npx tsx scripts/rollback-supabase-migration.ts --confirm
```

## Migration Process

### Step 1: Preparation

1. **Backup your PostgreSQL database:**
   ```bash
   pg_dump -U username -d skillswap > backup.sql
   ```

2. **Verify Supabase setup:**
   ```bash
   node test-supabase-connection.js
   ```

3. **Check environment variables:**
   ```bash
   # Ensure these are set in .env
   DATABASE_URL="postgresql://..."
   SUPABASE_URL="https://your-project.supabase.co"
   SUPABASE_SERVICE_ROLE_KEY="eyJ..."
   ```

### Step 2: Test Migration (Dry Run)

```bash
npx tsx scripts/migrate-messages-to-supabase.ts --dry-run
```

Review the output to ensure:
- Message count is correct
- No errors in transformation
- Conversation grouping looks correct

### Step 3: Run Migration

```bash
npx tsx scripts/migrate-messages-to-supabase.ts
```

The script will:
1. Fetch messages from PostgreSQL in batches
2. Create conversations in Supabase
3. Transform and insert messages
4. Verify data integrity
5. Print summary report

**Expected Output:**
```
🚀 Starting message migration...

Configuration:
  - Batch size: 100
  - Dry run: NO
  - Skip verification: NO

📊 Found 1,234 messages to migrate

📦 Processing batch 1...
   Messages 1 to 100
   ✅ Migrated: 100/1234

...

🔍 Verifying migration...

PostgreSQL messages: 1234
Supabase messages: 1234
✅ Message counts match!

Conversations created: 45

📋 Sampling random messages for verification...
   Verified 5/5 sample messages
   ✅ All samples match!

============================================================
📊 MIGRATION SUMMARY
============================================================
Total messages found:     1234
Successfully migrated:    1234
Failed migrations:        0
Conversations created:    45
Success rate:             100.00%
============================================================

⏱️  Total time: 12.34s

✅ Migration completed successfully!
```

### Step 4: Verify Migration

After migration, verify the data:

1. **Check Supabase Dashboard:**
   - Go to Table Editor
   - Verify `chat_messages` table has data
   - Check `conversations` table

2. **Test in Application:**
   - Open messages page
   - Verify messages display correctly
   - Test sending new messages
   - Check read receipts

3. **Run Sample Queries:**
   ```sql
   -- Count messages
   SELECT COUNT(*) FROM chat_messages;

   -- Count conversations
   SELECT COUNT(*) FROM conversations;

   -- Check recent messages
   SELECT * FROM chat_messages 
   ORDER BY created_at DESC 
   LIMIT 10;
   ```

### Step 5: Rollback (If Needed)

If something goes wrong:

```bash
# Clear Supabase data
npx tsx scripts/rollback-supabase-migration.ts --confirm

# Fix issues

# Re-run migration
npx tsx scripts/migrate-messages-to-supabase.ts
```

## Troubleshooting

### Error: "Missing Supabase environment variables"

**Solution:** Ensure `.env` file has:
```env
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJ..."
```

### Error: "relation does not exist"

**Solution:** Run the Supabase migration SQL:
```bash
# In Supabase SQL Editor, run:
supabase-skillswap-chat-migration.sql
```

### Error: "violates foreign key constraint"

**Solution:** This means conversations aren't being created properly. Check:
1. User IDs exist in both databases
2. Conversation creation logic is working
3. Run with `--dry-run` to debug

### Migration is slow

**Solutions:**
1. Increase batch size: `BATCH_SIZE=200 npx tsx ...`
2. Run during off-peak hours
3. Check network connection to Supabase
4. Verify Supabase project isn't paused (free tier)

### Message counts don't match

**Solutions:**
1. Check for errors in migration summary
2. Look for failed messages in error log
3. Verify no messages were created during migration
4. Re-run verification: `npx tsx scripts/migrate-messages-to-supabase.ts --skip-verification`

### "Rate limit exceeded"

**Solution:** Supabase free tier has rate limits. Either:
1. Reduce batch size: `BATCH_SIZE=50`
2. Add delays between batches (modify script)
3. Upgrade Supabase plan
4. Run migration in smaller chunks

## Data Transformation

### PostgreSQL → Supabase Mapping

| PostgreSQL (Message) | Supabase (chat_messages) |
|---------------------|--------------------------|
| id | (new UUID) |
| senderId | sender_id |
| receiverId | receiver_id |
| messageText | message_text |
| messageType | message_type |
| mediaUrl | media_url |
| readAt | read_at |
| createdAt | created_at |
| - | conversation_id (generated) |

### Conversation ID Generation

Conversations are created by combining user IDs:
```typescript
// Ensure consistent ordering
const [user1, user2] = [senderId, receiverId].sort();
conversationId = `${user1}_${user2}`;
```

This ensures the same conversation is used regardless of who sends first.

## Post-Migration

After successful migration:

1. **Update Application Code:**
   - Switch from Socket.io to Supabase subscriptions
   - Use new hooks (`useSupabaseChat`, etc.)
   - Update API endpoints

2. **Monitor Performance:**
   - Check Supabase dashboard for usage
   - Monitor real-time connections
   - Watch for errors in logs

3. **Gradual Rollout:**
   - Test with small user group first
   - Monitor for issues
   - Gradually enable for all users

4. **Deprecate Old System:**
   - Keep PostgreSQL messages as backup
   - After 30 days of stable operation, consider archiving
   - Update documentation

## Support

If you encounter issues:
1. Check this README
2. Review error messages in migration output
3. Check Supabase logs in dashboard
4. Verify environment variables
5. Test with dry-run mode

## Safety Features

The migration script includes:
- ✅ Dry-run mode for testing
- ✅ Batch processing to avoid memory issues
- ✅ Error tracking and reporting
- ✅ Data verification
- ✅ Rollback capability
- ✅ Progress tracking
- ✅ Automatic conversation creation
- ✅ Data transformation validation

## Performance

Expected migration times:
- 1,000 messages: ~10 seconds
- 10,000 messages: ~2 minutes
- 100,000 messages: ~20 minutes
- 1,000,000 messages: ~3 hours

*Times vary based on network speed and Supabase plan*
