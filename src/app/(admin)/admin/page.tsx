import { redirect } from "next/navigation";

export const instant = false;

/** Dashboard statistik admin dibangun di Tahap 8; sementara arahkan ke Bank Soal. */
export default function AdminHome() {
  redirect("/admin/soal");
}
