import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireUser } from "@/lib/auth/session";

/** Halaman ini bergantung pada sesi login, jadi dirender per request (tidak diprerender). */
export const instant = false;

/** Layout area peserta: wajib login (diverifikasi di server). */
export default async function PesertaLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  return <DashboardShell user={{ fullName: user.fullName, email: user.email, role: user.role }}>{children}</DashboardShell>;
}
