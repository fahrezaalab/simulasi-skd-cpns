import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { systemSettings } from "@/db/schema";

/** Info kontak admin (teks bebas, mis. email atau WhatsApp) yang tampil di halaman Lupa Password. */
export async function getAdminContact(): Promise<string> {
  const [row] = await db.select({ value: systemSettings.value }).from(systemSettings).where(eq(systemSettings.key, "admin_contact")).limit(1);
  const v = row?.value as { text?: unknown } | undefined;
  return typeof v?.text === "string" ? v.text : "";
}
