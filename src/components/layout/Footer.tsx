import Link from "next/link";
import { Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";

const footerLinks = [
  {
    title: "Belajar",
    links: [
      { label: "Materi TWK", href: "/materi#twk" },
      { label: "Materi TIU", href: "/materi#tiu" },
      { label: "Materi TKP", href: "/materi#tkp" },
    ],
  },
  {
    title: "Simulasi",
    links: [
      { label: "Paket Simulasi", href: "/paket" },
      { label: "Simulasi SKD Full", href: "/paket" },
      { label: "Leaderboard", href: "/paket" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { label: "FAQ", href: "/#faq" },
      { label: "Masuk", href: "/login" },
      { label: "Daftar", href: "/daftar" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-100">
      <Container className="py-14">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-200">{siteConfig.description}</p>
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="mt-4 inline-flex items-center gap-2 text-sm text-gold-300 hover:text-gold-200"
            >
              <Mail className="h-4 w-4" /> {siteConfig.contactEmail}
            </a>
          </div>
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold text-white">{group.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-navy-200 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-navy-200">
          <strong className="text-gold-300">Disclaimer:</strong> {siteConfig.disclaimer} Kunjungi{" "}
          <a href={siteConfig.officialInfoUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
            sscasn.bkn.go.id
          </a>{" "}
          untuk informasi resmi.
        </div>

        <p className="mt-8 text-center text-xs text-navy-300">
          © 2026 {siteConfig.name}. Platform latihan independen.
        </p>
      </Container>
    </footer>
  );
}
