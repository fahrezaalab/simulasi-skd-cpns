import { Quote } from "lucide-react";
import { testimonials } from "@/data/landing";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Testimonials() {
  return (
    <section id="testimoni" className="scroll-mt-20 bg-navy-900 py-20 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Testimoni" title="Kata mereka yang sedang berjuang" light />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6">
              <Quote className="h-8 w-8 text-gold-400" />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-navy-100">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400 text-sm font-bold text-navy-950">
                  {t.initials}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">{t.name}</span>
                  <span className="block text-xs text-navy-300">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        {/* Hapus catatan ini setelah testimoni diganti dengan testimoni pengguna asli. */}
        <p className="mt-6 text-center text-xs text-navy-400">Testimoni ilustrasi selama masa pengembangan.</p>
      </Container>
    </section>
  );
}
