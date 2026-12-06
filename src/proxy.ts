import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/** Awalan rute yang wajib login. */
const PROTECTED_PREFIXES = ["/dashboard", "/analisis", "/ujian", "/hasil", "/profil", "/admin"];

const isProtected = (path: string) => PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

/**
 * Lapis pertama proteksi: tamu tanpa cookie sesi dialihkan ke /login.
 * Ini hanya cek cepat keberadaan cookie. Validasi sesi & role yang sebenarnya
 * dilakukan di server (requireUser / requireAdmin) pada setiap halaman dan aksi.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (isProtected(pathname) && !getSessionCookie(request)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/analisis/:path*", "/ujian/:path*", "/hasil/:path*", "/profil/:path*", "/admin/:path*"],
};
