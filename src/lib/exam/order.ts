import "server-only";
import { createHash } from "node:crypto";

/**
 * Urutan acak yang stabil (hasil sama untuk sesi + item yang sama) tanpa menyimpan apa pun.
 * Dipakai ruang ujian dan halaman pembahasan agar huruf pilihan (A-E) konsisten.
 */
export function stableOrder<T extends { id: string }>(items: T[], seed: string): T[] {
  return [...items].sort((x, y) => {
    const hx = createHash("sha256").update(seed + x.id).digest("hex");
    const hy = createHash("sha256").update(seed + y.id).digest("hex");
    return hx < hy ? -1 : hx > hy ? 1 : 0;
  });
}
