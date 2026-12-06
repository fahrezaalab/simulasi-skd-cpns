import { z } from "zod";
import { JOB_LEVELS } from "@/config/categories";

export const PACKAGE_KINDS = [
  { value: "full", label: "Simulasi SKD Lengkap" },
  { value: "twk", label: "Latihan TWK" },
  { value: "tiu", label: "Latihan TIU" },
  { value: "tkp", label: "Latihan TKP" },
  { value: "tingkat_kesulitan", label: "Berdasarkan Tingkat Kesulitan" },
  { value: "lainnya", label: "Lainnya" },
  { value: "skb_full", label: "SKB Full Test" },
  { value: "skb_latihan", label: "Latihan SKB per kelompok" },
] as const;

/** Jenis paket yang valid untuk tiap kategori ujian. */
export const KINDS_BY_CATEGORY: Record<"SKD" | "SKB", string[]> = {
  SKD: ["full", "twk", "tiu", "tkp", "tingkat_kesulitan", "lainnya"],
  SKB: ["skb_full", "skb_latihan", "tingkat_kesulitan", "lainnya"],
};

export const DIFFICULTIES = ["mudah", "sedang", "sulit"] as const;
export type PackageKind = (typeof PACKAGE_KINDS)[number]["value"];

export const kindLabel = (k: string) => PACKAGE_KINDS.find((x) => x.value === k)?.label ?? k;

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const packageSchema = z.object({
  name: z.string().trim().min(3, "Nama paket minimal 3 karakter.").max(100, "Nama paket maksimal 100 karakter."),
  slug: z
    .string()
    .trim()
    .min(3, "Alamat paket minimal 3 karakter.")
    .max(80, "Alamat paket maksimal 80 karakter.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Alamat hanya boleh huruf kecil, angka, dan tanda hubung."),
  description: z.string().trim().max(500, "Deskripsi maksimal 500 karakter."),
  category: z.enum(["SKD", "SKB"], { error: "Pilih kategori ujian." }),
  kind: z.enum(["full", "twk", "tiu", "tkp", "tingkat_kesulitan", "lainnya", "skb_full", "skb_latihan"], { error: "Pilih jenis paket." }),
  level: z.enum(["", ...JOB_LEVELS.map((j) => j.value)] as [string, ...string[]]),
  difficulty: z.enum(["", "mudah", "sedang", "sulit"]),
  examLevel: z.enum(["", "easy", "normal", "master"]),
  durationMinutes: z.number({ error: "Durasi harus berupa angka." }).int("Durasi harus bilangan bulat.").min(1, "Durasi minimal 1 menit.").max(300, "Durasi maksimal 300 menit."),
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  isActive: z.boolean(),
  questionIds: z
    .array(z.string().regex(UUID, "ID soal tidak valid."))
    .min(1, "Pilih minimal 1 soal.")
    .max(300, "Maksimal 300 soal per paket."),
}).superRefine((d, ctx) => {
  if (!KINDS_BY_CATEGORY[d.category].includes(d.kind)) {
    ctx.addIssue({ code: "custom", path: ["kind"], message: `Jenis paket tidak sesuai dengan kategori ${d.category}.` });
  }
});

export type PackageInput = z.infer<typeof packageSchema>;

/** Nilai mentah form (semua string/boolean) yang bisa dikirim balik ke klien. */
export interface PackageFormValues {
  name: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  kind: string;
  difficulty: string;
  examLevel: string;
  durationMinutes: string;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  isActive: boolean;
  questionIds: string[];
}

export function formToPackageValues(fd: FormData): PackageFormValues {
  const s = (k: string) => (typeof fd.get(k) === "string" ? (fd.get(k) as string) : "");
  return {
    name: s("name"),
    slug: s("slug"),
    description: s("description"),
    category: s("category") || "SKD",
    level: s("level"),
    kind: s("kind"),
    difficulty: s("difficulty"),
    examLevel: s("examLevel"),
    durationMinutes: s("durationMinutes"),
    shuffleQuestions: fd.get("shuffleQuestions") === "on",
    shuffleOptions: fd.get("shuffleOptions") === "on",
    isActive: fd.get("isActive") === "on",
    questionIds: fd.getAll("questionIds").filter((v): v is string => typeof v === "string"),
  };
}

export function packageErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function valuesToPackageInput(v: PackageFormValues) {
  return {
    ...v,
    slug: v.slug.trim() || slugify(v.name),
    durationMinutes: v.durationMinutes.trim() === "" ? Number.NaN : Number(v.durationMinutes),
  };
}
