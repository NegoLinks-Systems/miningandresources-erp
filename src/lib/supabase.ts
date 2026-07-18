import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Production data layer. When VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are
// set (see .env.example), the app can authenticate and read/write through
// Supabase with Row Level Security. Without them, the app runs fully in
// evaluation mode with the local demo engine.

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null =
  url && anonKey && !url.includes('YOUR-PROJECT') ? createClient(url, anonKey) : null

export const supabaseConfigured = supabase !== null
