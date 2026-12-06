import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/validation/auth";

const ALLOWED_TYPES: EmailOtpType[] = ["signup", "recovery", "email", "email_change", "invite", "magiclink"];

/**
 * Verifikasi tautan email berbasis token_hash (konfirmasi akun & reset password).
 * Berbeda dengan /auth/callback, cara ini tetap berhasil walau tautan dibuka
 * di browser/perangkat lain. Template email Supabase perlu diarahkan ke sini
 * (lihat README bagian "Template email").
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNextPath(searchParams.get("next"), type === "recovery" ? "/reset-password" : "/dashboard");

  if (tokenHash && type && ALLOWED_TYPES.includes(type) && isSupabaseConfigured()) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  return NextResponse.redirect(`${origin}/login?status=tautan-tidak-valid`);
}
