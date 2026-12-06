import { features } from "@/data/landing";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Features() {
  return (
    <section id="fitur" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Fitur Unggulan"
          title="Semua yang kamu butuhkan untuk latihan SKD"
          description="Dirancang agar latihanmu terasa seperti ujian sungguhan, dengan evaluasi yang membantu kamu berkembang."
        />
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="bg-white p-6 transition-colors hover:bg-navy-50/40 sm:p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-50 text-gold-600 ring-1 ring-gold-100">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-navy-900">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{f.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
