import { ArrowLeft, Construction } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

interface ComingSoonProps {
  title: string;
  stage: string;
  description: string;
}

/** Halaman sementara untuk rute yang akan dibangun pada tahap berikutnya. */
export function ComingSoon({ title, stage, description }: ComingSoonProps) {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 items-center bg-linear-to-b from-navy-50 to-white py-24">
        <Container className="max-w-xl text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-100 text-gold-600">
            <Construction className="h-7 w-7" />
          </span>
          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-gold-600">{stage}</p>
          <h1 className="mt-2 text-3xl font-bold text-navy-900">{title}</h1>
          <p className="mt-3 text-slate-600">{description}</p>
          <ButtonLink href="/" variant="outline" className="mt-8">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
          </ButtonLink>
        </Container>
      </main>
      <Footer />
    </>
  );
}
