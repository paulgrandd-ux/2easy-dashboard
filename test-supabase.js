// Simple Supabase connection test
// Run with: node test-supabase.js

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: './backend/.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

console.log('🔍 Testing Supabase Connection...\n');
console.log('URL:', supabaseUrl);
console.log('Key:', supabaseKey ? `${supabaseKey.substring(0, 20)}...` : 'NOT SET');
console.log('');

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: SUPABASE_URL or SUPABASE_SERVICE_KEY not set in backend/.env');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Test 1: Check if we can connect
console.log('Test 1: Testing basic connection...');
try {
  const { data, error } = await supabase
    .from('properties')
    .select('count')
    .limit(1);

  if (error) {
    // If table doesn't exist yet, that's okay
    if (error.code === 'PGRST116' || error.message.includes('relation "properties" does not exist')) {
      console.log('✅ Connection successful!');
      console.log('⚠️  Note: Properties table not found - you need to run migrations');
      console.log('   Follow the steps in SUPABASE_SETUP.md to create tables\n');
    } else {
      console.error('❌ Error:', error.message);
      process.exit(1);
    }
  } else {
    console.log('✅ Connection successful!');
    console.log('✅ Properties table exists!');
    console.log('📊 Current property count:', data?.[0]?.count || 0);
    console.log('');
  }
} catch (err) {
  console.error('❌ Connection failed:', err.message);
  process.exit(1);
}

// Test 2: Check if we can query auth.users (to verify service key works)
console.log('Test 2: Testing service key permissions...');
try {
  const { data, error } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1,
  });

  if (error) {
    console.error('❌ Service key test failed:', error.message);
    console.log('   Your service key might be incorrect\n');
  } else {
    console.log('✅ Service key is valid!');
    console.log('👥 Users in database:', data.users.length > 0 ? data.users.length : 'No users yet');
    console.log('');
  }
} catch (err) {
  console.error('❌ Service key test failed:', err.message);
}

// Test 3: List all tables
console.log('Test 3: Checking database tables...');
try {
  const { data, error } = await supabase.rpc('pg_tables', {});

  if (error) {
    // Try alternative method
    console.log('⚠️  Cannot list tables (this is normal if migrations haven\'t been run)');
  }

  console.log('');
  console.log('='.repeat(60));
  console.log('✅ SUPABASE CONNECTION TEST COMPLETE');
  console.log('='.repeat(60));
  console.log('');
  console.log('Next Steps:');
  console.log('1. If tables don\'t exist, run the migrations in SUPABASE_SETUP.md');
  console.log('2. Create a test user in Supabase Dashboard');
  console.log('3. Run the seed script to populate sample data');
  console.log('4. Start building the application!');
  console.log('');

} catch (err) {
  console.log('⚠️  Table listing not available (this is normal)');
  console.log('');
}
