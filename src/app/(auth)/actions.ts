"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { AuthFormState } from "@/lib/auth/types";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  safeNextPath,
  toFieldErrors,
} from "@/lib/validation/auth";

const NOT_CONFIGURED: AuthFormState = {
  status: "error",
  message: "Layanan autentikasi belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.",
};

async function siteOrigin() {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

/** Terjemahkan pesan error umum Supabase Auth. */
function translateAuthError(message: string, code?: string): string {
  const c = code ?? "";
  if (c === "invalid_credentials" || /invalid login credentials/i.test(message)) return "Email atau password salah.";
  if (c === "email_not_confirmed" || /email not confirmed/i.test(message))
    return "Email belum dikonfirmasi. Cek kotak masuk email kamu.";
  if (c === "user_already_exists" || /already registered/i.test(message)) return "Email sudah terdaftar. Silakan masuk.";
  if (c === "over_email_send_rate_limit" || /rate limit/i.test(message))
    return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.";
  if (c === "weak_password") return "Password terlalu lemah. Gunakan kombinasi huruf dan angka.";
  if (c === "same_password") return "Password baru tidak boleh sama dengan password lama.";
  return "Terjadi kesalahan. Silakan coba lagi.";
}

export async function registerAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = {
    fullName: str(formData, "fullName"),
    email: str(formData, "email"),
    password: str(formData, "password"),
    confirmPassword: str(formData, "confirmPassword"),
  };
  const values = { fullName: raw.fullName, email: raw.email };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  if (!isSupabaseConfigured()) return { ...NOT_CONFIGURED, values };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=/dashboard`,
    },
  });

  if (error) return { status: "error", message: translateAuthError(error.message, error.code), values };

  // Supabase mengembalikan user tanpa identitas bila email sudah terdaftar (anti-enumerasi).
  if (data.user && data.user.identities?.length === 0) {
    return { status: "error", message: "Email sudah terdaftar. Silakan masuk.", values };
  }

  if (data.session) redirect("/dashboard");

  return {
    status: "success",
    message: `Pendaftaran berhasil. Kami mengirim tautan konfirmasi ke ${parsed.data.email}. Buka tautan tersebut untuk mengaktifkan akun.`,
  };
}

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { email: str(formData, "email"), password: str(formData, "password") };
  const values = { email: raw.email };
  const next = safeNextPath(str(formData, "next"));

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  if (!isSupabaseConfigured()) return { ...NOT_CONFIGURED, values };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { status: "error", message: translateAuthError(error.message, error.code), values };

  const { data: profile } = await supabase.from("profiles").select("is_active").eq("id", data.user.id).maybeSingle();
  if (profile && profile.is_active === false) {
    await supabase.auth.signOut();
    return { status: "error", message: "Akun kamu sedang dinonaktifkan. Hubungi administrator.", values };
  }

  redirect(next);
}

export async function forgotPasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { email: str(formData, "email") };
  const parsed = forgotPasswordSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error), values: raw };
  if (!isSupabaseConfigured()) return { ...NOT_CONFIGURED, values: raw };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=/reset-password`,
  });
  if (error && /rate limit/i.test(error.message)) {
    return { status: "error", message: translateAuthError(error.message, error.code), values: raw };
  }

  // Pesan sama untuk email terdaftar maupun tidak, agar tidak membocorkan data pengguna.
  return {
    status: "success",
    message: "Jika email tersebut terdaftar, tautan untuk mengatur ulang password sudah dikirim. Cek kotak masuk atau folder spam.",
  };
}

export async function resetPasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { password: str(formData, "password"), confirmPassword: str(formData, "confirmPassword") };
  const parsed = resetPasswordSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error) };
  if (!isSupabaseConfigured()) return NOT_CONFIGURED;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Tautan reset sudah kedaluwarsa. Silakan minta tautan baru." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", message: translateAuthError(error.message, error.code) };

  redirect("/dashboard?status=password-diperbarui");
}

export async function logoutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login?status=keluar");
}
