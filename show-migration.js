#!/usr/bin/env node

/**
 * Migration Display Tool
 * Shows migration SQL one at a time for easy copying
 */

import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get migration number from command line argument
const migrationNum = process.argv[2];

// Get all migration files
const migrationsDir = join(__dirname, 'supabase/migrations');
const migrationFiles = readdirSync(migrationsDir)
  .filter(f => f.endsWith('.sql'))
  .sort();

if (!migrationNum) {
  console.log('\n📋 Available Migrations:\n');
  migrationFiles.forEach((file, i) => {
    console.log(`  ${i + 1}. ${file}`);
  });
  console.log('\n💡 Usage: node show-migration.js <number>');
  console.log('   Example: node show-migration.js 1\n');
  console.log('🔗 SQL Editor: https://supabase.com/dashboard/project/dbstmwwwhazbzpralwbd/sql/new\n');
  process.exit(0);
}

const index = parseInt(migrationNum) - 1;

if (index < 0 || index >= migrationFiles.length) {
  console.error(`❌ Invalid migration number. Choose 1-${migrationFiles.length}`);
  process.exit(1);
}

const file = migrationFiles[index];
const sql = readFileSync(join(migrationsDir, file), 'utf8');

console.log('\n' + '═'.repeat(70));
console.log(`📄 Migration ${migrationNum}/${migrationFiles.length}: ${file}`);
console.log('═'.repeat(70));
console.log('\n📋 Copy the SQL below and paste into Supabase SQL Editor:\n');
console.log('─'.repeat(70));
console.log(sql);
console.log('─'.repeat(70));
console.log('\n✅ After pasting, click "Run" in the SQL Editor');
console.log(`➡️  Next: node show-migration.js ${parseInt(migrationNum) + 1}\n`);
