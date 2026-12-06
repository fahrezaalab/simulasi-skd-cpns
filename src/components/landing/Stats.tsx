import { stats } from "@/data/landing";
import { Container } from "@/components/ui/Container";
import { formatNumber } from "@/lib/utils";

export function Stats() {
  return (
    <section aria-label="Statistik platform" className="relative z-10 -mt-4">
      <Container>
        <dl className="grid grid-cols-2 overflow-hidden rounded-2xl bg-navy-900 shadow-xl shadow-navy-900/20 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col px-6 py-7 text-center sm:py-8 ${i % 2 === 0 ? "border-r border-white/10" : ""} ${i < 2 ? "border-b border-white/10 lg:border-b-0" : ""} lg:border-r lg:last:border-r-0`}
            >
              <dt className="order-2 mt-1 text-sm text-navy-200">{s.label}</dt>
              <dd className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {formatNumber(s.value)}
                <span className="text-gold-300">{s.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
