/**
 * Setup Verification Script
 * Checks that all environment variables are set and database is accessible
 */

import { config } from 'dotenv';
import { resolve } from 'path';
import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';

// Polyfill WebSocket for Node.js < 22
if (typeof global.WebSocket === 'undefined') {
  global.WebSocket = WebSocket as any;
}

// Load .env.local file
const envPath = resolve(process.cwd(), '.env.local');
console.log('Loading environment from:', envPath);
config({ path: envPath });

async function verifySetup() {
  console.log('🔍 Verifying NesyAI Setup...\n');

  // Check environment variables
  const requiredEnvVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'JWT_SECRET',
  ];

  const optionalEnvVars = ['HUME_AI_API_KEY'];

  let allRequired = true;

  console.log('📋 Environment Variables:');
  for (const envVar of requiredEnvVars) {
    const exists = !!process.env[envVar];
    console.log(`  ${exists ? '✅' : '❌'} ${envVar}: ${exists ? 'Set' : 'Missing'}`);
    if (!exists) allRequired = false;
  }

  for (const envVar of optionalEnvVars) {
    const exists = !!process.env[envVar];
    console.log(`  ${exists ? '✅' : '⚠️ '} ${envVar}: ${exists ? 'Set' : 'Not set (optional)'}`);
  }

  if (!allRequired) {
    console.log('\n❌ Setup incomplete. Please configure missing environment variables in .env.local');
    process.exit(1);
  }

  // Create Supabase client
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  // Check database connection
  console.log('\n📊 Database Connection:');
  
  try {
    
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);

    if (error) {
      console.log(`  ❌ Database error: ${error.message}`);
      console.log('  💡 Make sure you have run the schema.sql in your Supabase project');
      process.exit(1);
    }

    console.log('  ✅ Connected to database successfully');
  } catch (error) {
    console.log(`  ❌ Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  }

  // Verify tables exist
  console.log('\n📦 Database Tables:');
  const tables = [
    'users',
    'wellness_scores',
    'score_corrections',
    'ai_tasks',
    'todos',
    'diary_entries',
    'therapists',
    'therapist_availability',
    'sessions',
    'therapist_messages',
    'conversations',
    'conversation_messages',
    'crisis_flags',
  ];

  for (const table of tables) {
    try {
      const { error } = await supabase.from(table).select('count').limit(0);
      console.log(`  ${error ? '❌' : '✅'} ${table}`);
      if (error) {
        console.log(`     Error: ${error.message}`);
      }
    } catch (error) {
      console.log(`  ❌ ${table} - ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  console.log('\n✨ Setup verification complete!');
  console.log('🚀 Run `npm run dev` to start the development server');
}

verifySetup().catch((error) => {
  console.error('\n❌ Verification failed:', error);
  process.exit(1);
});
