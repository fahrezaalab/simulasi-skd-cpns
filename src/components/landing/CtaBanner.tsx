import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function CtaBanner() {
  return (
    <section className="pb-20 sm:pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-navy-700 to-navy-900 px-6 py-12 text-center sm:px-12 sm:py-16">
          <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-navy-500/40 blur-3xl" />
          <h2 className="relative text-2xl font-bold text-white sm:text-3xl">Mulai latihan hari ini, lebih siap esok hari.</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-navy-100">
            Daftar gratis dan kerjakan simulasi SKD pertamamu dalam suasana seperti ujian CAT.
          </p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/daftar" variant="gold" size="lg">
              Daftar Gratis <ArrowRight className="h-5 w-5" />
            </ButtonLink>
            <ButtonLink href="/paket" variant="outline-light" size="lg">
              Lihat Paket Simulasi
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
