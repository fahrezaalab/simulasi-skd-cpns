"use server";

import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { accounts, sessions, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";

const idSchema = z.string().min(1).max(100);

/** Aktifkan atau nonaktifkan akun. Admin tidak dapat menonaktifkan dirinya sendiri; sesi login pengguna dicabut. */
export async function setUserActiveAction(formData: FormData) {
  const admin = await requireAdmin("/admin/pengguna");
  const id = idSchema.parse(formData.get("id"));
  const active = formData.get("active") === "1";
  if (id === admin.id) return;
  await db.update(users).set({ isActive: active }).where(eq(users.id, id));
  if (!active) await db.delete(sessions).where(eq(sessions.userId, id));
  revalidatePath("/admin/pengguna");
}

/** Ubah peran. Admin tidak dapat mengubah perannya sendiri agar selalu ada minimal satu admin. */
export async function setUserRoleAction(formData: FormData) {
  const admin = await requireAdmin("/admin/pengguna");
  const id = idSchema.parse(formData.get("id"));
  const role = z.enum(["peserta", "admin"]).parse(formData.get("role"));
  if (id === admin.id) return;
  await db.update(users).set({ role }).where(eq(users.id, id));
  revalidatePath("/admin/pengguna");
}

export interface ResetState {
  status: "idle" | "ok" | "error";
  message?: string;
  /** Password sementara: hanya dikirim ke admin satu kali, tidak disimpan dalam bentuk asli. */
  tempPassword?: string;
  name?: string;
  email?: string;
}

/** Reset password pengguna: buat password sementara acak, wajibkan ganti saat masuk, cabut semua sesi. */
export async function resetUserPasswordAction(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const admin = await requireAdmin("/admin/pengguna");
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { status: "error", message: "Pengguna tidak valid." };
  if (id.data === admin.id) return { status: "error", message: "Ganti passwordmu sendiri lewat menu Akun & Password." };

  const [u] = await db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(eq(users.id, id.data)).limit(1);
  if (!u) return { status: "error", message: "Pengguna tidak ditemukan." };

  const temp = randomBytes(9).toString("base64url");
  const hash = await hashPassword(temp);
  const updated = await db
    .update(accounts)
    .set({ password: hash, updatedAt: new Date() })
    .where(and(eq(accounts.userId, u.id), eq(accounts.providerId, "credential")))
    .returning({ id: accounts.id });
  if (updated.length === 0) return { status: "error", message: "Akun ini tidak memakai login email dan password." };

  await db.update(users).set({ mustChangePassword: true, updatedAt: new Date() }).where(eq(users.id, u.id));
  await db.delete(sessions).where(eq(sessions.userId, u.id));
  revalidatePath("/admin/pengguna");
  return { status: "ok", tempPassword: temp, name: u.name, email: u.email };
}
