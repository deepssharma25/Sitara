/* Supabase client. The app is fully functional without credentials (local
   demo mode); it upgrades to the real backend the moment both env vars are set. */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

/** True when a real Supabase project is configured via .env. */
export const isSupabaseConfigured = Boolean(url && anonKey);

/** Storage bucket that holds chore proof photos. */
export const PHOTO_BUCKET = "chore-photos";

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
