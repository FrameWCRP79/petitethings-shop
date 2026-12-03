import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True when Supabase is configured. Without it the site runs in demo mode with sample products. */
export const isSupabaseConfigured = Boolean(url && anon);

let browserClient: SupabaseClient | null = null;

/** Shared client. The anon key is public by design; row level security in supabase/schema.sql protects the data. */
export function supabase(): SupabaseClient {
  if (!url || !anon) throw new Error("Supabase is not configured");
  if (typeof window === "undefined") return createClient(url, anon, { auth: { persistSession: false } });
  browserClient ??= createClient(url, anon);
  return browserClient;
}

export const BUCKET = "products";
