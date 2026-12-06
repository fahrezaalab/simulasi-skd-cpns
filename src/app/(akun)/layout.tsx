import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireUser } from "@/lib/auth/session";

/** Halaman akun: boleh dibuka walau password wajib diganti (bila tidak, terjadi pengalihan berulang). */
export const instant = false;

export default async function AkunLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser("/profil", { allowMustChange: true });
  return <DashboardShell user={{ fullName: user.fullName, email: user.email, role: user.role }}>{children}</DashboardShell>;
}
