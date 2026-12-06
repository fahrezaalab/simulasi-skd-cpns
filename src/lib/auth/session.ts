import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  role: "peserta" | "admin";
  isActive: boolean;
}

/** Ambil user yang sedang login beserta profilnya (di-cache per request). */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // Selalu dirender per request, apa pun konfigurasi env saat build.
  await connection();
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: user.email ?? "",
    fullName: profile?.full_name || (user.user_metadata?.full_name as string | undefined) || "Peserta",
    role: profile?.role === "admin" ? "admin" : "peserta",
    isActive: profile?.is_active ?? true,
  };
});

/** Wajib login. Dipanggil di awal setiap halaman/aksi terproteksi. */
export async function requireUser(nextPath = "/dashboard") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  if (!user.isActive) redirect("/login?status=nonaktif");
  return user;
}
