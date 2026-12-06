import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client untuk Client Component.
 * Dipakai mulai Tahap 2 (autentikasi). Membutuhkan env NEXT_PUBLIC_SUPABASE_URL
 * dan NEXT_PUBLIC_SUPABASE_ANON_KEY (lihat .env.example).
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
