import { z } from "zod";
import { ALL_SUBJECT_CODES, isSkbCode } from "@/config/categories";

export const SUBJECTS = ALL_SUBJECT_CODES as [(typeof ALL_SUBJECT_CODES)[number], ...(typeof ALL_SUBJECT_CODES)[number][]];
export const LEVELS = ["", "ahli_pertama", "ahli_muda", "ahli_madya", "ahli_utama"] as const;
export const DIFFICULTIES = ["mudah", "sedang", "sulit"] as const;
export const LABELS = ["A", "B", "C", "D", "E"] as const;
export type SubjectCodeT = (typeof SUBJECTS)[number];

/** Soal TKP memakai bobot 1-5; soal lain berkunci tunggal. SKB dan TKP memiliki alasan per pilihan. */
export const usesReasons = (subject: string) => subject === "TKP" || isSkbCode(subject);
export type DifficultyT = (typeof DIFFICULTIES)[number];

const optionSchema = z.object({
  body: z.string().trim().min(1, "Teks pilihan wajib diisi.").max(1000, "Maksimal 1000 karakter."),
  weight: z.number().int(),
  isCorrect: z.boolean(),
  reason: z.string().trim().max(1000, "Maksimal 1000 karakter."),
});

/**
 * Skema soal. Dipakai oleh form admin dan impor Excel (validasi server).
 * TWK/TIU: tepat satu kunci jawaban (bobot 5, lainnya 0).
 * TKP: lima pilihan dengan bobot 1-5, tanpa kunci tunggal.
 */
export const questionSchema = z
  .object({
    subject: z.enum(SUBJECTS, { error: "Pilih kategori." }),
    topicId: z.string().uuid().nullable(),
    difficulty: z.enum(DIFFICULTIES, { error: "Pilih tingkat kesulitan." }),
    examLevel: z.enum(["easy", "normal", "master"], { error: "Pilih level ujian." }),
    body: z.string().trim().min(10, "Pertanyaan minimal 10 karakter.").max(4000, "Maksimal 4000 karakter."),
    explanation: z.string().trim().max(4000, "Maksimal 4000 karakter."),
    tips: z.string().trim().max(2000, "Maksimal 2000 karakter."),
    applicationExample: z.string().trim().max(3000, "Maksimal 3000 karakter."),
    reference: z.string().trim().max(1000, "Maksimal 1000 karakter."),
    level: z.enum(LEVELS),
    isActive: z.boolean(),
    options: z.array(optionSchema).length(5),
  })
  .superRefine((d, ctx) => {
    if (d.subject === "TKP") {
      d.options.forEach((o, i) => {
        if (o.weight < 1 || o.weight > 5) {
          ctx.addIssue({ code: "custom", path: ["options", i, "weight"], message: "Bobot TKP harus 1 sampai 5." });
        }
      });
    } else {
      const correct = d.options.filter((o) => o.isCorrect).length;
      if (correct !== 1) {
        ctx.addIssue({ code: "custom", path: ["correct"], message: "Pilih tepat satu kunci jawaban." });
      }
    }
  });

export type QuestionInput = z.infer<typeof questionSchema>;

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

/** Nilai form datar (string) untuk mengisi ulang form setelah error. */
export type QuestionFormValues = Record<string, string>;

export function formToValues(fd: FormData): QuestionFormValues {
  const v: QuestionFormValues = {};
  for (const k of ["subject", "topicId", "difficulty", "examLevel", "body", "explanation", "tips", "applicationExample", "reference", "level", "isActive", "correct"]) v[k] = str(fd, k);
  for (const l of LABELS) {
    v[`body_${l}`] = str(fd, `body_${l}`);
    v[`weight_${l}`] = str(fd, `weight_${l}`);
    v[`reason_${l}`] = str(fd, `reason_${l}`);
  }
  return v;
}

/** Ubah nilai form datar menjadi QuestionInput mentah untuk divalidasi zod. */
export function valuesToInput(v: QuestionFormValues) {
  const isTkp = v.subject === "TKP";
  return {
    subject: v.subject,
    topicId: v.topicId ? v.topicId : null,
    difficulty: v.difficulty,
    examLevel: v.examLevel || "normal",
    body: v.body,
    explanation: v.explanation ?? "",
    tips: v.tips ?? "",
    applicationExample: v.applicationExample ?? "",
    reference: v.reference ?? "",
    level: v.level ?? "",
    isActive: v.isActive === "on",
    options: LABELS.map((l) => ({
      body: v[`body_${l}`] ?? "",
      weight: isTkp ? Number.parseInt(v[`weight_${l}`] ?? "", 10) || 0 : v.correct === l ? 5 : 0,
      isCorrect: !isTkp && v.correct === l,
      reason: usesReasons(v.subject) ? (v[`reason_${l}`] ?? "") : "",
    })),
  };
}

/** Peta galat zod ke kunci field form. */
export function questionErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const [a, b, c] = issue.path;
    let key = String(a ?? "form");
    if (a === "options" && typeof b === "number") key = `${c === "weight" ? "weight" : "body"}_${LABELS[b]}`;
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Deteksi tipe gambar dari byte awal (tidak mempercayai klaim tipe dari browser). */
export function sniffImage(buf: Buffer): "image/png" | "image/jpeg" | "image/gif" | "image/webp" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf.subarray(1, 4).toString("ascii") === "PNG") return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

export const MAX_IMAGE_BYTES = 1024 * 1024; // 1 MB
