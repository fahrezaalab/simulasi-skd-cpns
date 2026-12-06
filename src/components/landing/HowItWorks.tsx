import { steps } from "@/data/landing";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HowItWorks() {
  return (
    <section className="bg-slate-50 py-20 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Alur Belajar" title="Empat langkah menuju siap ujian" />
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl border border-slate-200 bg-white p-6">
              <span className="absolute right-5 top-5 text-4xl font-extrabold text-navy-50">0{i + 1}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-700 text-gold-300">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-navy-900">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
