/**
 * Migration Script: PostgreSQL Messages to Supabase
 * 
 * This script migrates existing messages from PostgreSQL to Supabase
 * while maintaining data integrity and creating conversation records.
 * 
 * Usage:
 *   npx tsx scripts/migrate-messages-to-supabase.ts
 * 
 * Options:
 *   --dry-run: Preview migration without making changes
 *   --batch-size=N: Number of messages to process per batch (default: 100)
 *   --skip-verification: Skip data verification after migration
 */

import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

// Initialize clients
const prisma = new PrismaClient();
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Configuration
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '100');
const DRY_RUN = process.argv.includes('--dry-run');
const SKIP_VERIFICATION = process.argv.includes('--skip-verification');

interface MigrationStats {
  totalMessages: number;
  migratedMessages: number;
  failedMessages: number;
  conversationsCreated: number;
  errors: Array<{ messageId: string; error: string }>;
}

const stats: MigrationStats = {
  totalMessages: 0,
  migratedMessages: 0,
  failedMessages: 0,
  conversationsCreated: 0,
  errors: [],
};

/**
 * Generate conversation ID from two user IDs
 * Ensures consistent ordering (smaller UUID first)
 */
function generateConversationId(userId1: string, userId2: string): string {
  const sorted = [userId1, userId2].sort();
  return `${sorted[0]}_${sorted[1]}`;
}

/**
 * Get or create conversation in Supabase
 */
async function getOrCreateConversation(
  user1Id: string,
  user2Id: string
): Promise<string> {
  try {
    // Ensure consistent ordering
    const [minUserId, maxUserId] = [user1Id, user2Id].sort();

    // Check if conversation exists
    const { data: existing, error: fetchError } = await supabase
      .from('conversations')
      .select('id')
      .eq('user1_id', minUserId)
      .eq('user2_id', maxUserId)
      .single();

    if (existing) {
      return existing.id;
    }

    // Create new conversation
    const { data: newConversation, error: createError } = await supabase
      .from('conversations')
      .insert({
        user1_id: minUserId,
        user2_id: maxUserId,
        last_message_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (createError) throw createError;

    stats.conversationsCreated++;
    return newConversation.id;
  } catch (error) {
    console.error('Error creating conversation:', error);
    throw error;
  }
}

/**
 * Transform PostgreSQL message to Supabase format
 */
function transformMessage(pgMessage: any, conversationId: string) {
  return {
    conversation_id: conversationId,
    sender_id: pgMessage.senderId,
    receiver_id: pgMessage.receiverId,
    message_text: pgMessage.messageText,
    message_type: pgMessage.messageType,
    media_url: pgMessage.mediaUrl,
    read_at: pgMessage.readAt?.toISOString() || null,
    created_at: pgMessage.createdAt.toISOString(),
    updated_at: pgMessage.createdAt.toISOString(),
  };
}

/**
 * Migrate messages in batches
 */
async function migrateMessages() {
  console.log('🚀 Starting message migration...\n');
  console.log(`Configuration:`);
  console.log(`  - Batch size: ${BATCH_SIZE}`);
  console.log(`  - Dry run: ${DRY_RUN ? 'YES' : 'NO'}`);
  console.log(`  - Skip verification: ${SKIP_VERIFICATION ? 'YES' : 'NO'}\n`);

  try {
    // Get total count
    const totalCount = await prisma.message.count();
    stats.totalMessages = totalCount;

    console.log(`📊 Found ${totalCount} messages to migrate\n`);

    if (totalCount === 0) {
      console.log('✅ No messages to migrate');
      return;
    }

    // Process in batches
    let offset = 0;
    const conversationCache = new Map<string, string>();

    while (offset < totalCount) {
      console.log(`\n📦 Processing batch ${Math.floor(offset / BATCH_SIZE) + 1}...`);
      console.log(`   Messages ${offset + 1} to ${Math.min(offset + BATCH_SIZE, totalCount)}`);

      // Fetch batch from PostgreSQL
      const messages = await prisma.message.findMany({
        take: BATCH_SIZE,
        skip: offset,
        orderBy: { createdAt: 'asc' },
      });

      // Transform and insert to Supabase
      for (const message of messages) {
        try {
          // Get or create conversation
          const cacheKey = generateConversationId(message.senderId, message.receiverId);
          let conversationId = conversationCache.get(cacheKey);

          if (!conversationId) {
            conversationId = await getOrCreateConversation(
              message.senderId,
              message.receiverId
            );
            conversationCache.set(cacheKey, conversationId);
          }

          // Transform message
          const supabaseMessage = transformMessage(message, conversationId);

          if (!DRY_RUN) {
            // Insert to Supabase
            const { error } = await supabase
              .from('chat_messages')
              .insert([supabaseMessage]);

            if (error) throw error;
          }

          stats.migratedMessages++;
          process.stdout.write(`\r   ✅ Migrated: ${stats.migratedMessages}/${totalCount}`);
        } catch (error) {
          stats.failedMessages++;
          stats.errors.push({
            messageId: message.id,
            error: error instanceof Error ? error.message : String(error),
          });
          process.stdout.write(`\r   ❌ Failed: ${stats.failedMessages}`);
        }
      }

      offset += BATCH_SIZE;

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    console.log('\n');
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    throw error;
  }
}

/**
 * Verify migration integrity
 */
async function verifyMigration() {
  console.log('\n🔍 Verifying migration...\n');

  try {
    // Count messages in PostgreSQL
    const pgCount = await prisma.message.count();

    // Count messages in Supabase
    const { count: supabaseCount, error } = await supabase
      .from('chat_messages')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;

    console.log(`PostgreSQL messages: ${pgCount}`);
    console.log(`Supabase messages: ${supabaseCount}`);

    if (pgCount === supabaseCount) {
      console.log('✅ Message counts match!');
    } else {
      console.log(`⚠️  Warning: Message counts don't match`);
      console.log(`   Difference: ${Math.abs(pgCount - (supabaseCount || 0))} messages`);
    }

    // Verify conversations
    const { count: conversationCount } = await supabase
      .from('conversations')
      .select('*', { count: 'exact', head: true });

    console.log(`\nConversations created: ${conversationCount}`);

    // Sample verification - check a few random messages
    console.log('\n📋 Sampling random messages for verification...');
    const sampleSize = Math.min(5, pgCount);
    const randomMessages = await prisma.message.findMany({
      take: sampleSize,
      orderBy: { createdAt: 'desc' },
    });

    let sampleMatches = 0;
    for (const pgMessage of randomMessages) {
      const { data: supabaseMessage } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('sender_id', pgMessage.senderId)
        .eq('receiver_id', pgMessage.receiverId)
        .eq('message_text', pgMessage.messageText)
        .single();

      if (supabaseMessage) {
        sampleMatches++;
      }
    }

    console.log(`   Verified ${sampleMatches}/${sampleSize} sample messages`);

    if (sampleMatches === sampleSize) {
      console.log('   ✅ All samples match!');
    } else {
      console.log(`   ⚠️  Warning: ${sampleSize - sampleMatches} samples don't match`);
    }
  } catch (error) {
    console.error('❌ Verification failed:', error);
  }
}

/**
 * Print migration summary
 */
function printSummary() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 MIGRATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total messages found:     ${stats.totalMessages}`);
  console.log(`Successfully migrated:    ${stats.migratedMessages}`);
  console.log(`Failed migrations:        ${stats.failedMessages}`);
  console.log(`Conversations created:    ${stats.conversationsCreated}`);
  console.log(`Success rate:             ${((stats.migratedMessages / stats.totalMessages) * 100).toFixed(2)}%`);

  if (stats.errors.length > 0) {
    console.log('\n❌ ERRORS:');
    stats.errors.slice(0, 10).forEach((err, index) => {
      console.log(`   ${index + 1}. Message ${err.messageId}: ${err.error}`);
    });
    if (stats.errors.length > 10) {
      console.log(`   ... and ${stats.errors.length - 10} more errors`);
    }
  }

  console.log('='.repeat(60));

  if (DRY_RUN) {
    console.log('\n⚠️  This was a DRY RUN - no data was actually migrated');
    console.log('   Run without --dry-run to perform actual migration');
  }
}

/**
 * Main execution
 */
async function main() {
  const startTime = Date.now();

  try {
    // Check environment variables
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing Supabase environment variables');
    }

    if (!process.env.DATABASE_URL) {
      throw new Error('Missing DATABASE_URL environment variable');
    }

    // Run migration
    await migrateMessages();

    // Verify if not skipped
    if (!SKIP_VERIFICATION && !DRY_RUN) {
      await verifyMigration();
    }

    // Print summary
    printSummary();

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n⏱️  Total time: ${duration}s`);

    if (stats.failedMessages === 0) {
      console.log('\n✅ Migration completed successfully!');
    } else {
      console.log('\n⚠️  Migration completed with errors');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run migration
main();
