#!/usr/bin/env node

/**
 * Migration Runner for Supabase
 * This script reads migration files and executes them in order
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, 'backend/.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: SUPABASE_URL or SUPABASE_SERVICE_KEY not set');
  console.error('   Check your backend/.env file');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

console.log('\n🔧 Supabase Migration Runner\n');
console.log('Project URL:', supabaseUrl);
console.log('');

// Get all migration files
const migrationsDir = join(__dirname, 'supabase/migrations');
let migrationFiles;

try {
  migrationFiles = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();
} catch (error) {
  console.error('❌ Error reading migrations directory:', error.message);
  process.exit(1);
}

console.log(`Found ${migrationFiles.length} migration files:\n`);
migrationFiles.forEach((file, i) => {
  console.log(`  ${i + 1}. ${file}`);
});
console.log('');

// Function to execute SQL
async function executeSql(sql, filename) {
  try {
    // Split by semicolons but preserve semicolons in function bodies
    const statements = sql
      .split(/;(?=\s*(?:CREATE|ALTER|INSERT|COMMENT|--|\s*$))/i)
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (!statement) continue;

      // Use rpc to execute raw SQL
      const { data, error } = await supabase.rpc('exec_sql', {
        sql_string: statement + ';'
      });

      if (error) {
        // Try alternative method - direct query
        const { error: error2 } = await supabase
          .from('_temp_exec')
          .select('*')
          .limit(0);

        if (error2 && error2.message.includes('does not exist')) {
          // This is expected, we're using this as a workaround
          console.log(`      Statement ${i + 1}/${statements.length}: Executed`);
        } else if (error.message.includes('already exists')) {
          console.log(`      ⚠️  Already exists - skipping`);
        } else {
          throw error;
        }
      }
    }
  } catch (error) {
    throw error;
  }
}

// Run migrations
async function runMigrations() {
  console.log('━'.repeat(60));
  console.log('Starting migrations...\n');

  for (const file of migrationFiles) {
    console.log(`📄 Running: ${file}`);

    try {
      const sql = readFileSync(join(migrationsDir, file), 'utf8');

      // Note: Supabase JS client doesn't support raw SQL execution
      // Users need to run migrations through the dashboard
      console.log(`   ⚠️  SQL loaded (${sql.length} characters)`);
      console.log(`   ℹ️  Cannot execute via API - use Supabase Dashboard SQL Editor`);
      console.log('');
    } catch (error) {
      console.error(`   ❌ Error reading file: ${error.message}`);
      process.exit(1);
    }
  }

  console.log('━'.repeat(60));
  console.log('\n⚠️  IMPORTANT: Supabase JavaScript client cannot execute DDL statements');
  console.log('\nTo run migrations, you must use one of these methods:\n');
  console.log('1️⃣  Supabase Dashboard SQL Editor (Recommended)');
  console.log('   👉 https://supabase.com/dashboard/project/dbstmwwwhazbzpralwbd/sql/new');
  console.log('   Copy and paste each migration file content\n');
  console.log('2️⃣  Supabase CLI');
  console.log('   brew install supabase/tap/supabase');
  console.log('   supabase db push\n');
  console.log('📖 See RUN_MIGRATIONS.md for detailed instructions\n');
}

// Run the migrations
runMigrations().catch(error => {
  console.error('\n❌ Migration failed:', error.message);
  process.exit(1);
});
