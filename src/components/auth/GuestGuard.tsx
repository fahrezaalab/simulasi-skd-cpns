import { redirectIfAuthenticated } from "@/lib/auth/session";

/** Dirender di balik Suspense pada halaman tamu: alihkan ke dashboard bila sudah login. */
export async function GuestGuard() {
  await redirectIfAuthenticated();
  return null;
}
