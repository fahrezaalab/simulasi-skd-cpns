import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./env";

/** Supabase client untuk Client Component. */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
