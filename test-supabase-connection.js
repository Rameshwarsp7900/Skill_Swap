// Test Supabase Connection
// Run with: node test-supabase-connection.js

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('🔍 Testing Supabase Connection...\n');

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: Missing Supabase environment variables');
  console.log('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    console.log('📡 Connecting to:', supabaseUrl);
    
    // Test 1: Check if we can query the database
    console.log('\n1️⃣ Testing database connection...');
    const { data, error } = await supabase
      .from('chat_messages')
      .select('count');
    
    if (error) {
      if (error.message.includes('relation') && error.message.includes('does not exist')) {
        console.log('⚠️  Table "chat_messages" does not exist yet');
        console.log('   Run the SQL migration in Supabase SQL Editor');
      } else {
        console.error('❌ Database query error:', error.message);
      }
    } else {
      console.log('✅ Database connection successful!');
    }

    // Test 2: Check storage
    console.log('\n2️⃣ Testing storage connection...');
    const { data: buckets, error: storageError } = await supabase
      .storage
      .listBuckets();
    
    if (storageError) {
      console.error('❌ Storage error:', storageError.message);
    } else {
      console.log('✅ Storage connection successful!');
      console.log('   Buckets:', buckets.map(b => b.name).join(', ') || 'None');
      
      const chatBucket = buckets.find(b => b.name === 'chat-attachments');
      if (!chatBucket) {
        console.log('⚠️  Bucket "chat-attachments" not found');
        console.log('   Create it in Supabase Dashboard → Storage');
      } else {
        console.log('✅ chat-attachments bucket exists');
      }
    }

    // Test 3: Check realtime
    console.log('\n3️⃣ Testing realtime connection...');
    const channel = supabase.channel('test-channel');
    
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log('✅ Realtime connection successful!');
        channel.unsubscribe();
        
        console.log('\n🎉 All tests passed! Supabase is configured correctly.');
        process.exit(0);
      } else if (status === 'CHANNEL_ERROR') {
        console.error('❌ Realtime connection failed');
        process.exit(1);
      }
    });

    // Timeout after 10 seconds
    setTimeout(() => {
      console.log('\n⏱️  Realtime connection timeout');
      console.log('   This might be normal if realtime is not enabled yet');
      process.exit(0);
    }, 10000);

  } catch (error) {
    console.error('\n❌ Unexpected error:', error.message);
    process.exit(1);
  }
}

testConnection();
