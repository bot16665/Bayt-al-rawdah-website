import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';
import { AppError } from '../utils/AppError';

let adminClient: SupabaseClient | null = null;

/** Server-only Supabase client. The service role key is never sent to the browser. */
export function getSupabaseAdmin(): SupabaseClient {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    throw new AppError('Supabase server authentication is not configured', 500);
  }

  if (!adminClient) {
    adminClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return adminClient;
}
