"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpen, ClipboardList, SlidersHorizontal, Users, FileSpreadsheet, History, LayoutDashboard, KeyRound, Library, ListChecks, LogOut, Menu, Settings2, ShieldCheck, Trophy, X, Zap } from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const nav = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Full Test", href: "/paket", icon: ListChecks },
  { label: "Mini Tryout", href: "/mini", icon: Zap },
  { label: "Analisis Performa", href: "/analisis", icon: BarChart3 },
  { label: "Materi", href: "/materi", icon: BookOpen },
  { label: "Riwayat Ujian", href: "/dashboard#riwayat", icon: History },
  { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { label: "Akun & Password", href: "/profil", icon: KeyRound },
];

const adminNav = [
  { label: "Dashboard Admin", href: "/admin", icon: LayoutDashboard },
  { label: "Pengguna", href: "/admin/pengguna", icon: Users },
  { label: "Hasil Peserta", href: "/admin/hasil", icon: ClipboardList },
  { label: "Bank Soal", href: "/admin/soal", icon: Library },
  { label: "Soal per Level", href: "/admin/level", icon: BarChart3 },
  { label: "Mini Tryout", href: "/admin/mini", icon: Zap },
  { label: "Paket Simulasi", href: "/admin/paket", icon: ListChecks },
  { label: "Pengaturan SKB", href: "/admin/skb", icon: Settings2 },
  { label: "Pengaturan SKD", href: "/admin/pengaturan", icon: SlidersHorizontal },
  { label: "Impor Excel", href: "/admin/soal/import", icon: FileSpreadsheet },
  { label: "Akun & Password", href: "/profil", icon: KeyRound },
  { label: "Area Peserta", href: "/dashboard", icon: LayoutDashboard },
];

interface ShellProps {
  user: { fullName: string; email: string; role?: "peserta" | "admin" };
  /** "admin" menampilkan menu administrator; selain itu menu peserta. */
  variant?: "peserta" | "admin";
  children: React.ReactNode;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function DashboardShell({ user, variant = "peserta", children }: ShellProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const items = variant === "admin" ? adminNav : user.role === "admin" ? [...nav, { label: "Area Admin", href: "/admin", icon: ShieldCheck }] : nav;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label={variant === "admin" ? "Menu administrator" : "Menu peserta"}>
        {items.map((item) => {
          const active = item.href === pathname;
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-navy-700 text-white" : "text-slate-600 hover:bg-navy-50 hover:text-navy-800",
              )}
            >
              <item.icon className={cn("h-5 w-5", active ? "text-gold-300" : "text-slate-400")} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-400 text-sm font-bold text-navy-950">
            {initials(user.fullName) || "P"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-navy-900">{user.fullName}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <form action={logoutAction} className="mt-3">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" /> Keluar
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200 bg-white lg:block print:hidden">{sidebar}</aside>

      {/* Sidebar mobile */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-navy-950/40" aria-label="Tutup menu" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-72 max-w-[85%] bg-white shadow-xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden print:hidden">
          <Logo />
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg p-2 text-navy-800 hover:bg-navy-50"
            aria-label="Buka menu"
            aria-expanded={open}
          >
            <Menu className="h-6 w-6" />
          </button>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
