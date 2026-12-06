"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAPIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { auth } from "@/lib/auth/auth";
import { isAuthConfigured } from "@/lib/auth/config";
import type { AuthFormState } from "@/lib/auth/types";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  safeNextPath,
  toFieldErrors,
} from "@/lib/validation/auth";

const NOT_CONFIGURED: AuthFormState = {
  status: "error",
  message: "Database belum dikonfigurasi. Isi DATABASE_URL dan BETTER_AUTH_SECRET di .env.local lalu jalankan npm run db:migrate.",
};

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

/** Terjemahkan kode error Better Auth ke pesan berbahasa Indonesia. */
function translateAuthError(error: unknown): string {
  if (!isAPIError(error)) {
    console.error("[auth]", error);
    return "Terjadi kesalahan pada server. Silakan coba lagi.";
  }
  const code = (error.body as { code?: string } | undefined)?.code ?? "";
  if (error.status === 429 || error.statusCode === 429) return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.";
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Email atau password salah.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Email sudah terdaftar. Silakan masuk.";
    case "ACCOUNT_DISABLED":
      return "Akun kamu sedang dinonaktifkan. Hubungi administrator.";
    case "INVALID_TOKEN":
      return "Tautan reset tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.";
    case "INVALID_PASSWORD":
      return "Password saat ini salah.";
    case "PASSWORD_TOO_SHORT":
      return "Password minimal 8 karakter.";
    case "PASSWORD_TOO_LONG":
      return "Password maksimal 72 karakter.";
    default:
      console.error("[auth]", code, error.message);
      return "Terjadi kesalahan. Silakan coba lagi.";
  }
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
  if (!isAuthConfigured()) return { ...NOT_CONFIGURED, values };

  try {
    await auth.api.signUpEmail({
      body: {
        name: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        password: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch (error) {
    return { status: "error", message: translateAuthError(error), values };
  }

  redirect("/dashboard");
}

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { email: str(formData, "email"), password: str(formData, "password") };
  const values = { email: raw.email };
  const next = safeNextPath(str(formData, "next"));

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  if (!isAuthConfigured()) return { ...NOT_CONFIGURED, values };

  try {
    await auth.api.signInEmail({
      body: { email: parsed.data.email.toLowerCase(), password: parsed.data.password },
      headers: await headers(),
    });
  } catch (error) {
    return { status: "error", message: translateAuthError(error), values };
  }

  redirect(next);
}

export async function forgotPasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { email: str(formData, "email") };
  const parsed = forgotPasswordSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error), values: raw };
  if (!isAuthConfigured()) return { ...NOT_CONFIGURED, values: raw };
  if (!process.env.SMTP_HOST) {
    return { status: "error", message: "Pengiriman email belum aktif. Hubungi admin untuk mereset passwordmu.", values: raw };
  }

  try {
    await auth.api.requestPasswordReset({
      body: { email: parsed.data.email.toLowerCase(), redirectTo: "/reset-password" },
      headers: await headers(),
    });
  } catch (error) {
    // Jangan bocorkan apakah email terdaftar; hanya catat di server.
    console.error("[auth] requestPasswordReset", error);
  }

  return {
    status: "success",
    message: "Jika email tersebut terdaftar, tautan untuk mengatur ulang password sudah dikirim. Cek kotak masuk atau folder spam.",
  };
}

export async function resetPasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = { password: str(formData, "password"), confirmPassword: str(formData, "confirmPassword") };
  const token = str(formData, "token");
  const parsed = resetPasswordSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error) };
  if (!isAuthConfigured()) return NOT_CONFIGURED;
  if (!token) return { status: "error", message: "Tautan reset tidak valid. Silakan minta tautan baru." };

  try {
    await auth.api.resetPassword({ body: { newPassword: parsed.data.password, token }, headers: await headers() });
  } catch (error) {
    return { status: "error", message: translateAuthError(error) };
  }

  redirect("/login?status=password-diperbarui");
}

/** Ganti password untuk pengguna yang sedang login (wajib menyebut password saat ini). */
export async function changePasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = {
    currentPassword: str(formData, "currentPassword"),
    password: str(formData, "password"),
    confirmPassword: str(formData, "confirmPassword"),
  };
  const parsed = changePasswordSchema.safeParse(raw);
  if (!parsed.success) return { status: "error", fieldErrors: toFieldErrors(parsed.error) };
  if (!isAuthConfigured()) return NOT_CONFIGURED;

  // Ambil sesi SEBELUM mengganti password: perubahan password menerbitkan sesi baru dan mencabut yang lama.
  const before = await auth.api.getSession({ headers: await headers() }).catch(() => null);
  if (!before) return { status: "error", message: "Sesi berakhir. Silakan masuk lagi." };

  try {
    await auth.api.changePassword({
      body: { currentPassword: parsed.data.currentPassword, newPassword: parsed.data.password, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (error) {
    return { status: "error", message: translateAuthError(error) };
  }

  const wasForced = (before.user as { mustChangePassword?: boolean }).mustChangePassword === true;
  await db.update(users).set({ mustChangePassword: false }).where(eq(users.id, before.user.id));
  if (wasForced) redirect("/dashboard");
  return { status: "success", message: "Password berhasil diganti. Perangkat lain otomatis keluar." };
}

export async function logoutAction() {
  if (isAuthConfigured()) {
    try {
      await auth.api.signOut({ headers: await headers() });
    } catch (error) {
      console.error("[auth] signOut", error);
    }
  }
  redirect("/login?status=keluar");
}
