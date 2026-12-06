import { buildTemplate } from "@/lib/excel/questions";
import { getCurrentUser } from "@/lib/auth/session";

/** Unduh templat Excel impor soal (khusus admin). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user || !user.isActive || user.role !== "admin") return new Response("Forbidden", { status: 403 });

  const buf = await buildTemplate();
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="templat-impor-soal.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
