import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
/** Prefer `VITE_SUPABASE_ANON_KEY` (JWT anon public). Falls back to legacy publishable env name if present. */
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (import.meta.env.DEV && (!supabaseUrl || !supabaseAnonKey)) {
  console.warn(
    "[citymusichub] Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local"
  );
}

export const supabase = createClient(supabaseUrl ?? "", supabaseAnonKey ?? "");

// STEP 3 — optional one-time check: uncomment, run `npm run dev`, confirm `{ data: [], error: null }` in console, then comment out again before Step 2.
// void supabase.from("tracks").select("*").limit(1).then(console.log);
