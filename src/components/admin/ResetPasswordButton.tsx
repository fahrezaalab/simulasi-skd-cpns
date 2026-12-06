"use client";

import { useActionState, useState } from "react";
import { resetUserPasswordAction, type ResetState } from "@/app/(admin)/admin/pengguna/actions";

export function ResetPasswordButton({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState<ResetState, FormData>(resetUserPasswordAction, { status: "idle" });
  const [copied, setCopied] = useState(false);
  const [closed, setClosed] = useState(false);
  const open = !closed && state.status !== "idle" && !pending;

  return (
    <>
      <form
        action={(fd) => {
          if (!window.confirm(`Reset password ${name}? Semua sesi loginnya akan keluar.`)) return;
          setClosed(false);
          setCopied(false);
          action(fd);
        }}
      >
        <input type="hidden" name="id" value={id} />
        <button type="submit" disabled={pending} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
          {pending ? "Mereset…" : "Reset password"}
        </button>
      </form>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            {state.status === "ok" ? (
              <>
                <h2 className="text-lg font-bold text-navy-900">Password sementara dibuat</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {state.name} ({state.email})
                </p>
                <p className="mt-4 select-all rounded-xl border border-gold-300 bg-gold-50 px-4 py-3 text-center font-mono text-lg font-semibold tracking-wide text-navy-900">{state.tempPassword}</p>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  Password ini hanya tampil sekali dan tidak disimpan. Sampaikan langsung ke pengguna lewat kanal yang aman. Saat masuk, pengguna diminta membuat password baru.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(state.tempPassword ?? "");
                      setCopied(true);
                    }}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? "Tersalin" : "Salin"}
                  </button>
                  <button type="button" onClick={() => setClosed(true)} className="rounded-xl bg-navy-700 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800">
                    Selesai
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-lg font-bold text-navy-900">Reset gagal</h2>
                <p className="mt-2 text-sm text-slate-600">{state.message}</p>
                <div className="mt-5 flex justify-end">
                  <button type="button" onClick={() => setClosed(true)} className="rounded-xl bg-navy-700 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800">
                    Tutup
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
