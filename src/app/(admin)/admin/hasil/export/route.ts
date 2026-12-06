import ExcelJS from "exceljs";
import { requireAdmin } from "@/lib/auth/session";
import { listAdminResults } from "@/lib/data/admin-stats";

/** Ekspor hasil peserta ke Excel. Hanya admin; server memverifikasi peran sebelum membaca data. */
export async function GET(request: Request) {
  await requireAdmin("/admin/hasil");
  const url = new URL(request.url);
  const u = url.searchParams.get("ujian");
  const category = u === "skd" ? "SKD" : u === "skb" ? "SKB" : undefined;
  const q = url.searchParams.get("q")?.trim().slice(0, 80) || undefined;
  const rows = await listAdminResults({ category, q, limit: 5000 });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Hasil");
  ws.columns = [
    { header: "Waktu", key: "time", width: 20 }, { header: "Nama", key: "name", width: 26 }, { header: "Email", key: "email", width: 30 },
    { header: "Ujian", key: "cat", width: 8 }, { header: "Paket", key: "pkg", width: 38 }, { header: "Benar", key: "c", width: 8 }, { header: "Salah", key: "w", width: 8 },
    { header: "Kosong", key: "b", width: 8 }, { header: "TWK", key: "twk", width: 8 }, { header: "TIU", key: "tiu", width: 8 }, { header: "TKP", key: "tkp", width: 8 },
    { header: "Skor", key: "total", width: 10 }, { header: "Skor maks", key: "max", width: 10 }, { header: "Durasi (menit)", key: "dur", width: 14 }, { header: "Status", key: "status", width: 16 },
  ];
  ws.getRow(1).font = { bold: true };
  // Cegah injeksi rumus saat dibuka di Excel: awali sel teks berbahaya dengan apostrof.
  const safe = (s: string) => (/^[=+\-@\t\r]/.test(s) ? `'${s}` : s);
  for (const r of rows) {
    ws.addRow({
      time: new Date(r.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }), name: safe(r.name), email: safe(r.email), cat: r.category, pkg: safe(r.package),
      c: r.correct, w: r.wrong, b: r.blank, twk: r.category === "SKD" ? r.twk : null, tiu: r.category === "SKD" ? r.tiu : null, tkp: r.category === "SKD" ? r.tkp : null,
      total: r.total, max: r.max, dur: Math.round(r.durationSeconds / 60), status: r.isPassed === null ? "-" : r.isPassed ? "Memenuhi" : "Belum memenuhi",
    });
  }
  const buf = await wb.xlsx.writeBuffer();
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="hasil-${category?.toLowerCase() ?? "semua"}-${stamp}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
