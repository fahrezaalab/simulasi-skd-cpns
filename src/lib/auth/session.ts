import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "./auth";
import { isAuthConfigured } from "./config";

export type UserRole = "peserta" | "admin";

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  mustChangePassword: boolean;
}

/** Ambil user yang sedang login dari sesi di database (di-cache per request). */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  await connection(); // selalu dirender per request
  if (!isAuthConfigured()) return null;

  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null);
  if (!session) return null;

  const u = session.user as typeof session.user & { role?: string; isActive?: boolean; mustChangePassword?: boolean };
  return {
    id: u.id,
    email: u.email,
    fullName: u.name || "Peserta",
    role: u.role === "admin" ? "admin" : "peserta",
    isActive: u.isActive !== false,
    mustChangePassword: u.mustChangePassword === true,
  };
});

/** Wajib login. Dipanggil di awal setiap halaman/aksi terproteksi. */
export async function requireUser(nextPath = "/dashboard", opts: { allowMustChange?: boolean } = {}) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  if (!user.isActive) redirect("/login?status=nonaktif");
  // Password sementara dari admin: wajib diganti sebelum memakai fitur lain.
  if (user.mustChangePassword && !opts.allowMustChange) redirect("/profil?wajib=1");
  return user;
}

/** Wajib admin. Dipakai untuk halaman & aksi dashboard administrator (Tahap 8). */
export async function requireAdmin(nextPath = "/admin") {
  const user = await requireUser(nextPath);
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

/** Untuk halaman tamu (masuk/daftar): alihkan bila sudah login. */
export async function redirectIfAuthenticated() {
  const user = await getCurrentUser();
  if (user?.isActive) redirect("/dashboard");
}
