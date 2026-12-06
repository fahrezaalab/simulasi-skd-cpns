import type { MiniKind } from "./levels";

/** Batas pengaturan Mini Tryout yang boleh diisi admin. */
export const MINI_LIMITS = { minMinutes: 5, maxMinutes: 60, minQuestions: 5, maxQuestions: 40 } as const;

export interface MiniOverride {
  minutes: number;
  composition: Record<string, number>;
}

/** Validasi masukan admin untuk satu jenis Mini Tryout. Mengembalikan pesan galat atau null. */
export function validateMiniInput(kind: MiniKind, minutes: unknown, composition: Record<string, unknown>): string | null {
  if (typeof minutes !== "number" || !Number.isInteger(minutes) || minutes < MINI_LIMITS.minMinutes || minutes > MINI_LIMITS.maxMinutes) {
    return `Durasi harus bilangan bulat ${MINI_LIMITS.minMinutes} sampai ${MINI_LIMITS.maxMinutes} menit.`;
  }
  const allowed = Object.keys(kind.composition);
  let total = 0;
  for (const code of allowed) {
    const n = composition[code];
    if (typeof n !== "number" || !Number.isInteger(n) || n < 0 || n > MINI_LIMITS.maxQuestions) {
      return `Jumlah soal ${code} harus bilangan bulat 0 sampai ${MINI_LIMITS.maxQuestions}.`;
    }
    total += n;
  }
  for (const code of Object.keys(composition)) {
    if (!allowed.includes(code)) return `Kategori ${code} tidak termasuk dalam ${kind.name}.`;
  }
  if (total < MINI_LIMITS.minQuestions || total > MINI_LIMITS.maxQuestions) {
    return `Total soal harus ${MINI_LIMITS.minQuestions} sampai ${MINI_LIMITS.maxQuestions} (sekarang ${total}).`;
  }
  return null;
}

/** Ambil override valid dari nilai tersimpan; nilai rusak diabaikan sehingga bawaan dipakai. */
export function parseMiniOverrides(raw: unknown, kinds: MiniKind[]): Record<string, MiniOverride> {
  const out: Record<string, MiniOverride> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const k of kinds) {
    const v = (raw as Record<string, unknown>)[k.slug] as Partial<MiniOverride> | undefined;
    if (!v || typeof v !== "object") continue;
    const comp = (v.composition ?? {}) as Record<string, unknown>;
    if (validateMiniInput(k, v.minutes, comp) === null) out[k.slug] = { minutes: v.minutes as number, composition: comp as Record<string, number> };
  }
  return out;
}

export const miniTotal = (composition: Record<string, number>) => Object.values(composition).reduce((a, b) => a + b, 0);
