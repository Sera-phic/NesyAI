/**
 * Supabase Server Client
 * SERVER-SIDE ONLY - Do not import in client components
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Server-side Supabase client with service role (admin operations).
// It can be null if the server env vars are not available.
export const supabaseServer = supabaseUrl && supabaseServiceKey
  ? createClient(
      supabaseUrl,
      supabaseServiceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )
  : null;

export function getSupabaseServerClient() {
  if (!supabaseServer) {
    throw new Error('Missing Supabase server environment variables');
  }
  return supabaseServer;
}
