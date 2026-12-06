import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireAdmin } from "@/lib/auth/session";

/** Dirender per request karena bergantung pada sesi login. */
export const instant = false;

/** Layout area administrator: wajib login sebagai admin (diverifikasi di server). */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireAdmin();
  return (
    <DashboardShell variant="admin" user={{ fullName: user.fullName, email: user.email, role: user.role }}>
      {children}
    </DashboardShell>
  );
}
