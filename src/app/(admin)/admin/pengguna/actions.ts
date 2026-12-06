"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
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
