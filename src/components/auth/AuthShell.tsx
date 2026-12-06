import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { siteConfig } from "@/config/site";

const points = [
  "Simulasi 110 soal dengan timer seperti CAT",
  "Skor TWK, TIU, TKP langsung keluar",
  "Pembahasan dan grafik perkembangan nilai",
];

/** Tata letak halaman autentikasi: panel brand di kiri, form di kanan. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-navy-900 p-12 text-white lg:flex lg:flex-col">
        <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-navy-600/40 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="relative">
          <Logo light />
        </div>
        <div className="relative my-auto max-w-md">
          <h2 className="text-3xl font-bold leading-tight">
            Latihan terarah, <span className="text-gold-300">lebih percaya diri</span> di hari ujian.
          </h2>
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-navy-100">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs leading-relaxed text-navy-300">{siteConfig.disclaimer}</p>
      </aside>

      <main className="flex flex-col bg-white px-5 py-8 sm:px-10">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto my-auto w-full max-w-md py-10">
          <h1 className="text-2xl font-bold tracking-tight text-navy-950 sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
