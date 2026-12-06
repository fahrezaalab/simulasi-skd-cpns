"use client";

import { Printer } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";

/** Membuka dialog cetak browser; pilih "Simpan sebagai PDF" untuk mengunduh. */
export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClasses("outline", "md")}>
      <Printer className="h-4 w-4" /> Unduh / Cetak PDF
    </button>
  );
}
