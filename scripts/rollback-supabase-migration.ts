/**
 * Rollback Script: Clear Supabase Chat Data
 * 
 * This script removes all migrated data from Supabase,
 * allowing you to retry the migration if needed.
 * 
 * ⚠️  WARNING: This will delete ALL chat data from Supabase!
 * 
 * Usage:
 *   npx tsx scripts/rollback-supabase-migration.ts --confirm
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as readline from 'readline';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface RollbackStats {
  messagesDeleted: number;
  reactionsDeleted: number;
  conversationsDeleted: number;
  typingIndicatorsDeleted: number;
  presenceDeleted: number;
}

const stats: RollbackStats = {
  messagesDeleted: 0,
  reactionsDeleted: 0,
  conversationsDeleted: 0,
  typingIndicatorsDeleted: 0,
  presenceDeleted: 0,
};

/**
 * Ask for user confirmation
 */
async function confirmRollback(): Promise<boolean> {
  if (process.argv.includes('--confirm')) {
    return true;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(
      '\n⚠️  WARNING: This will DELETE ALL chat data from Supabase!\n' +
      'Are you sure you want to continue? (type "yes" to confirm): ',
      (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === 'yes');
      }
    );
  });
}

/**
 * Delete all data from a table
 */
async function clearTable(tableName: string): Promise<number> {
  try {
    console.log(`\n🗑️  Clearing ${tableName}...`);

    // Get count before deletion
    const { count: beforeCount } = await supabase
      .from(tableName)
      .select('*', { count: 'exact', head: true });

    console.log(`   Found ${beforeCount || 0} records`);

    if (!beforeCount || beforeCount === 0) {
      console.log(`   ✅ Table is already empty`);
      return 0;
    }

    // Delete all records
    const { error } = await supabase
      .from(tableName)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all (dummy condition)

    if (error) throw error;

    // Verify deletion
    const { count: afterCount } = await supabase
      .from(tableName)
      .select('*', { count: 'exact', head: true });

    const deleted = (beforeCount || 0) - (afterCount || 0);
    console.log(`   ✅ Deleted ${deleted} records`);

    return deleted;
  } catch (error) {
    console.error(`   ❌ Error clearing ${tableName}:`, error);
    throw error;
  }
}

/**
 * Perform rollback
 */
async function performRollback() {
  console.log('\n🔄 Starting rollback...\n');

  try {
    // Delete in order (respecting foreign key constraints)
    
    // 1. Delete message reactions (depends on messages)
    stats.reactionsDeleted = await clearTable('message_reactions');

    // 2. Delete typing indicators
    stats.typingIndicatorsDeleted = await clearTable('typing_indicators');

    // 3. Delete user presence
    stats.presenceDeleted = await clearTable('user_presence');

    // 4. Delete messages (depends on conversations)
    stats.messagesDeleted = await clearTable('chat_messages');

    // 5. Delete conversations (last, as messages depend on it)
    stats.conversationsDeleted = await clearTable('conversations');

    console.log('\n✅ Rollback completed successfully!');
  } catch (error) {
    console.error('\n❌ Rollback failed:', error);
    throw error;
  }
}

/**
 * Print rollback summary
 */
function printSummary() {
  console.log('\n' + '='.repeat(60));
  console.log('📊 ROLLBACK SUMMARY');
  console.log('='.repeat(60));
  console.log(`Messages deleted:          ${stats.messagesDeleted}`);
  console.log(`Reactions deleted:         ${stats.reactionsDeleted}`);
  console.log(`Conversations deleted:     ${stats.conversationsDeleted}`);
  console.log(`Typing indicators deleted: ${stats.typingIndicatorsDeleted}`);
  console.log(`Presence records deleted:  ${stats.presenceDeleted}`);
  console.log('='.repeat(60));
}

/**
 * Main execution
 */
async function main() {
  try {
    console.log('🔄 SUPABASE MIGRATION ROLLBACK');
    console.log('='.repeat(60));

    // Check environment variables
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing Supabase environment variables');
    }

    // Get confirmation
    const confirmed = await confirmRollback();

    if (!confirmed) {
      console.log('\n❌ Rollback cancelled by user');
      process.exit(0);
    }

    // Perform rollback
    await performRollback();

    // Print summary
    printSummary();

    console.log('\n✅ All Supabase chat data has been cleared');
    console.log('   You can now re-run the migration script');
  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run rollback
main();
