"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";

/** Peserta mengatur sendiri apakah namanya tampil di leaderboard publik. */
export async function setLeaderboardVisibilityAction(formData: FormData) {
  const user = await requireUser("/leaderboard");
  const show = formData.get("show") === "1";
  await db.update(users).set({ showOnLeaderboard: show }).where(eq(users.id, user.id));
  revalidatePath("/leaderboard");
}
