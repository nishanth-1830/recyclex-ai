import { createClient } from '@supabase/supabase-js'
import { env } from './env.js'

// Admin client: uses the SECRET key and bypasses Row Level Security.
// Because of that, every query in our code must filter by the logged-in user's id.
export const supabaseAdmin = createClient(env.supabaseUrl, env.supabaseSecretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})