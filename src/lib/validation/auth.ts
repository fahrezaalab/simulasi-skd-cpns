import { z } from "zod";

/**
 * Skema validasi autentikasi.
 * Dipakai di dua sisi: form (client) untuk umpan balik cepat,
 * dan Server Action (server) sebagai validasi yang sebenarnya.
 */

const email = z
  .string({ error: "Email wajib diisi." })
  .trim()
  .min(1, "Email wajib diisi.")
  .max(254, "Email terlalu panjang.")
  .pipe(z.email("Format email tidak valid."));

const password = z
  .string({ error: "Password wajib diisi." })
  .min(8, "Password minimal 8 karakter.")
  .max(72, "Password maksimal 72 karakter.")
  .regex(/[A-Za-z]/, "Password harus mengandung huruf.")
  .regex(/[0-9]/, "Password harus mengandung angka.");

export const registerSchema = z
  .object({
    fullName: z
      .string({ error: "Nama lengkap wajib diisi." })
      .trim()
      .min(3, "Nama lengkap minimal 3 karakter.")
      .max(100, "Nama lengkap maksimal 100 karakter.")
      .regex(/^[\p{L}\s.'-]+$/u, "Nama hanya boleh berisi huruf, spasi, titik, apostrof, atau tanda hubung."),
    email,
    password,
    confirmPassword: z.string({ error: "Konfirmasi password wajib diisi." }).min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama.",
  });

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Password wajib diisi." }).min(1, "Password wajib diisi."),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string({ error: "Password saat ini wajib diisi." }).min(1, "Password saat ini wajib diisi."),
    password,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama.",
  })
  .refine((d) => d.password !== d.currentPassword, {
    path: ["password"],
    message: "Password baru harus berbeda dari password saat ini.",
  });

export type FieldErrors = Partial<Record<string, string>>;

/** Ubah hasil zod menjadi { field: pesan pertama }. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Cegah open redirect: hanya izinkan path internal. */
export function safeNextPath(next: unknown, fallback = "/dashboard") {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
