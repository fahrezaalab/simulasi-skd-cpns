import "server-only";

import ExcelJS from "exceljs";
import { LABELS, questionSchema, usesReasons, type QuestionInput } from "@/lib/validation/question";

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_IMPORT_ROWS = 500;

export const HEADERS = [
  "Kategori",
  "Topik",
  "Tingkat",
  "Pertanyaan",
  "Opsi A",
  "Opsi B",
  "Opsi C",
  "Opsi D",
  "Opsi E",
  "Kunci",
  "Bobot A",
  "Bobot B",
  "Bobot C",
  "Bobot D",
  "Bobot E",
  "Alasan A",
  "Alasan B",
  "Alasan C",
  "Alasan D",
  "Alasan E",
  "Pembahasan",
  "Tips",
  "Aktif",
  "Contoh Penerapan",
  "Referensi",
  "Jenjang",
  "Level Ujian",
] as const;

const FIELD_LABEL: Record<string, string> = {
  subject: "Kategori",
  difficulty: "Tingkat",
  examLevel: "Level Ujian",
  body: "Pertanyaan",
  explanation: "Pembahasan",
  tips: "Tips",
  applicationExample: "Contoh Penerapan",
  reference: "Referensi",
  level: "Jenjang",
};

function cellText(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if (v instanceof Date) return v.toISOString();
    if ("richText" in v) return v.richText.map((r) => r.text).join("").trim();
    if ("result" in v) return cellText(v.result as ExcelJS.CellValue);
    if ("text" in v) return String((v as { text: unknown }).text ?? "").trim();
    return "";
  }
  return String(v).trim();
}

export interface ParsedRow {
  row: number;
  topicName: string;
  input: Omit<QuestionInput, "topicId">;
}
export interface ImportError {
  row: number;
  message: string;
}

/** Baca berkas .xlsx dan ubah menjadi baris soal tervalidasi (tanpa menyentuh database). */
export async function parseQuestionWorkbook(buffer: Buffer): Promise<{ rows: ParsedRow[]; errors: ImportError[] }> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as unknown as ExcelJS.Buffer);
  const ws = wb.getWorksheet("Soal") ?? wb.worksheets[0];
  if (!ws) return { rows: [], errors: [{ row: 0, message: "Lembar kerja tidak ditemukan." }] };

  // Peta header -> indeks kolom (tidak peka huruf besar/kecil)
  const col = new Map<string, number>();
  ws.getRow(1).eachCell((cell, n) => col.set(cellText(cell.value).toLowerCase(), n));
  const missing = ["kategori", "tingkat", "pertanyaan", "opsi a", "opsi e"].filter((h) => !col.has(h));
  if (missing.length) {
    return { rows: [], errors: [{ row: 1, message: `Kolom wajib tidak ditemukan: ${missing.join(", ")}. Unduh templat terbaru.` }] };
  }

  const get = (r: ExcelJS.Row, name: string) => {
    const idx = col.get(name.toLowerCase());
    return idx ? cellText(r.getCell(idx).value) : "";
  };

  const rows: ParsedRow[] = [];
  const errors: ImportError[] = [];

  for (let n = 2; n <= ws.rowCount; n++) {
    const r = ws.getRow(n);
    if (HEADERS.every((h) => get(r, h) === "")) continue;
    if (rows.length + errors.length >= MAX_IMPORT_ROWS) {
      errors.push({ row: n, message: `Maksimal ${MAX_IMPORT_ROWS} baris per berkas.` });
      break;
    }

    const subject = get(r, "Kategori").toUpperCase();
    const key = get(r, "Kunci").toUpperCase();
    const activeRaw = get(r, "Aktif").toLowerCase();

    const raw = {
      subject,
      topicId: null,
      difficulty: get(r, "Tingkat").toLowerCase(),
      examLevel: get(r, "Level Ujian").toLowerCase() || "normal",
      body: get(r, "Pertanyaan"),
      explanation: get(r, "Pembahasan"),
      tips: get(r, "Tips"),
      applicationExample: get(r, "Contoh Penerapan"),
      reference: get(r, "Referensi"),
      level: get(r, "Jenjang").toLowerCase().replace(/\s+/g, "_"),
      isActive: !["tidak", "nonaktif", "no", "false", "0"].includes(activeRaw),
      options: LABELS.map((l) => {
        const w = Number.parseInt(get(r, `Bobot ${l}`), 10);
        return {
          body: get(r, `Opsi ${l}`),
          weight: subject === "TKP" ? (Number.isFinite(w) ? w : 0) : key === l ? 5 : 0,
          isCorrect: subject !== "TKP" && key === l,
          reason: usesReasons(subject) ? get(r, `Alasan ${l}`) : "",
        };
      }),
    };

    const parsed = questionSchema.safeParse(raw);
    if (!parsed.success) {
      const msgs = [
        ...new Set(
          parsed.error.issues.map((i) => {
            const [a, b, c] = i.path;
            const where =
              a === "options" && typeof b === "number" ? `Opsi ${LABELS[b]}${c === "weight" ? " (bobot)" : ""}: ` : a === "correct" ? "Kunci: " : `${FIELD_LABEL[String(a)] ?? String(a)}: `;
            return where + i.message;
          }),
        ),
      ];
      errors.push({ row: n, message: msgs.join("; ") });
      continue;
    }
    const { topicId, ...input } = parsed.data;
    void topicId;
    rows.push({ row: n, topicName: get(r, "Topik"), input });
  }

  return { rows, errors };
}

/** Templat Excel dengan contoh baris dan petunjuk. */
export async function buildTemplate(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Soal", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.addRow([...HEADERS]);
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF17336D" } };
  ws.columns = HEADERS.map((h) => ({
    width: h === "Pertanyaan" ? 60 : h.startsWith("Opsi") || h.startsWith("Alasan") || h === "Pembahasan" || h === "Tips" ? 32 : 12,
  }));

  ws.addRow(["TWK", "Pilar negara", "mudah", "Sila ke-4 Pancasila berbunyi ....", "Ketuhanan Yang Maha Esa", "Kemanusiaan yang adil dan beradab", "Persatuan Indonesia", "Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan", "Keadilan sosial bagi seluruh rakyat Indonesia", "D", "", "", "", "", "", "", "", "", "", "", "Sila ke-4 berbunyi kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan.", "Hafalkan kata kunci tiap sila.", "ya", "", "", ""]);
  ws.addRow(["TIU", "Deret angka", "sedang", "2, 4, 8, 16, ...", "18", "24", "32", "36", "64", "C", "", "", "", "", "", "", "", "", "", "", "Setiap suku dikalikan 2.", "Cek rasio antarsuku.", "ya"]);
  ws.addRow(["TKP", "Pelayanan publik", "sedang", "Seorang warga datang dengan berkas kurang lengkap. Sikap Anda ....", "Menolak melayani", "Menjelaskan kekurangan dan membantu melengkapi", "Meminta datang lagi tanpa penjelasan", "Menyuruh bertanya ke petugas lain", "Menerima dan memberi daftar syarat tertulis", "", 1, 5, 3, 2, 4, "Tidak melayani.", "Solutif dan ramah.", "Kurang informatif.", "Mengalihkan tanggung jawab.", "Jelas namun kurang membantu.", "Penilaian TKP berdasarkan sikap pelayanan.", "Utamakan solusi.", "ya"]);

  const info = wb.addWorksheet("Petunjuk");
  info.columns = [{ width: 110 }];
  [
    "PETUNJUK PENGISIAN",
    "1. Isi lembar 'Soal'. Baris pertama (judul kolom) jangan diubah. Hapus baris contoh sebelum mengunggah.",
    "2. Kategori SKD: TWK, TIU, TKP. Kategori SKB: PEM, DB, JAR, KEM, ANA, DAT. Tingkat: mudah, sedang, atau sulit. Jenjang (SKB, opsional): ahli_pertama, ahli_muda, ahli_madya, ahli_utama.",
    "3. Topik: isi nama topik sesuai materi (mis. 'Pilar negara'). Jika kosong atau tidak cocok, soal disimpan tanpa topik.",
    "4. TWK, TIU, dan semua kategori SKB: isi kolom 'Kunci' (A-E); kolom Bobot dikosongkan, kolom Alasan opsional (SKB: jelaskan mengapa tiap pilihan benar/salah).",
    "5. TKP: kosongkan 'Kunci', isi Bobot A-E (angka 1-5) dan (opsional) Alasan A-E.",
    "6. Opsi A sampai E wajib diisi. Aktif: ya/tidak (kosong = ya).",
    `7. Maksimal ${MAX_IMPORT_ROWS} baris dan ${MAX_IMPORT_BYTES / 1024 / 1024} MB per berkas. Jika ada satu baris yang salah, tidak ada soal yang disimpan dan daftar kesalahan ditampilkan.`,
    "8. Gambar untuk soal figural ditambahkan lewat halaman Edit Soal setelah impor.",
  ].forEach((t, i) => {
    const row = info.addRow([t]);
    if (i === 0) row.font = { bold: true };
    row.alignment = { wrapText: true };
  });

  return Buffer.from(await wb.xlsx.writeBuffer());
}
