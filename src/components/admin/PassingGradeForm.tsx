"use client";

import { useActionState } from "react";
import { savePassingGradeAction, type PassingGradeState } from "@/app/(admin)/admin/pengaturan/actions";
import { FormAlert } from "@/components/auth/FormFields";

export function PassingGradeForm({ values }: { values: { TWK: number; TIU: number; TKP: number; note?: string } }) {
  const [state, action, pending] = useActionState<PassingGradeState, FormData>(savePassingGradeAction, { status: "idle" });
  const f = (name: "TWK" | "TIU" | "TKP", label: string) => (
    <label className="block text-sm"><span className="font-medium text-slate-700">{label}</span>
      <input name={name} type="number" min={0} step={1} defaultValue={values[name]} required className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 tabular-nums" /></label>
  );
  return (
    <form action={action} className="space-y-4">
      {state.status === "ok" && <FormAlert type="success">{state.message}</FormAlert>}
      {state.status === "error" && <FormAlert type="error">{state.message}</FormAlert>}
      <div className="grid gap-4 sm:grid-cols-3">{f("TWK", "Ambang TWK")}{f("TIU", "Ambang TIU")}{f("TKP", "Ambang TKP")}</div>
      <label className="block text-sm"><span className="font-medium text-slate-700">Catatan (tampil di halaman hasil)</span>
        <textarea name="note" defaultValue={values.note} rows={3} maxLength={500} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" /></label>
      <button type="submit" disabled={pending} className="rounded-xl bg-navy-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60">{pending ? "Menyimpan…" : "Simpan ambang batas"}</button>
    </form>
  );
}
