import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Logo brand SiapSKD (bukan logo instansi pemerintah). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-9 w-9", className)} aria-hidden="true">
      <rect width="40" height="40" rx="10" className="fill-navy-700" />
      <path d="M20 8 31 13v7c0 6.5-4.6 11-11 13-6.4-2-11-6.5-11-13v-7l11-5Z" className="fill-navy-500" />
      <path
        d="m14.5 20.5 4 4 7.5-8"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-gold-300"
      />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${siteConfig.name} beranda`}>
      <LogoMark />
      <span className="leading-tight">
        <span className={cn("block text-lg font-extrabold tracking-tight", light ? "text-white" : "text-navy-900")}>
          Siap<span className="text-gold-500">SKD</span>
        </span>
        <span className={cn("block text-[11px] font-medium", light ? "text-navy-200" : "text-slate-500")}>
          {siteConfig.tagline}
        </span>
      </span>
    </Link>
  );
}
