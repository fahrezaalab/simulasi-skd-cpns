import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./env";

/** Awalan rute yang wajib login. */
const PROTECTED_PREFIXES = ["/dashboard", "/ujian", "/hasil", "/profil", "/admin"];
/** Rute khusus tamu: pengguna yang sudah login diarahkan ke dashboard. */
const GUEST_ONLY = ["/login", "/daftar", "/lupa-password"];

const matches = (path: string, list: string[]) => list.some((p) => path === p || path.startsWith(`${p}/`));

/**
 * Me-refresh sesi Supabase di setiap request dan menerapkan proteksi rute.
 * Proteksi ini lapis pertama; setiap halaman/aksi tetap memverifikasi user di server.
 */
export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (!isSupabaseConfigured()) {
    // Tanpa Supabase, halaman terproteksi tidak bisa diakses.
    if (matches(path, PROTECTED_PREFIXES)) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Penting: jangan sisipkan logika lain antara createServerClient dan getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const redirectTo = (pathname: string, params?: Record<string, string>) => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = "";
    if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    const res = NextResponse.redirect(url);
    // Bawa cookie sesi yang mungkin baru di-refresh.
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  if (!user && matches(path, PROTECTED_PREFIXES)) {
    return redirectTo("/login", { next: path + request.nextUrl.search });
  }
  if (user && matches(path, GUEST_ONLY)) {
    return redirectTo("/dashboard");
  }

  return response;
}
