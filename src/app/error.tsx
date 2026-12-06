"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-xl font-bold text-[#0B1F4D]">Halaman gagal dimuat</h1>
      <p className="text-sm text-slate-600">
        Koneksi ke server atau database sempat terputus. Periksa internet Anda, lalu coba lagi.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="rounded-lg bg-[#0B1F4D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#143a8a]"
      >
        Coba lagi
      </button>
    </main>
  );
}
