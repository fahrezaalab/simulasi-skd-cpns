"use client";

import { useActionState } from "react";
import { saveSkbScoringAction, type SkbSettingsState } from "@/app/(admin)/admin/skb/actions";
import { FormAlert } from "@/components/auth/FormFields";

export function SkbScoringForm({ values }: { values: { correctPoint: number; wrongPoint: number; blankPoint: number } }) {
  const [state, action, pending] = useActionState<SkbSettingsState, FormData>(saveSkbScoringAction, { status: "idle" });
  const field = (name: keyof typeof values, label: string) => (
    <label className="block text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <input name={name} type="number" step={1} defaultValue={values[name]} required className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 tabular-nums" />
    </label>
  );
  return (
    <form action={action} className="space-y-4">
      {state.status === "ok" && <FormAlert type="success">{state.message}</FormAlert>}
      {state.status === "error" && <FormAlert type="error">{state.message}</FormAlert>}
      <div className="grid gap-4 sm:grid-cols-3">
        {field("correctPoint", "Poin jawaban benar")}
        {field("wrongPoint", "Poin jawaban salah")}
        {field("blankPoint", "Poin tidak dijawab")}
      </div>
      <button type="submit" disabled={pending} className="rounded-xl bg-navy-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60">
        {pending ? "Menyimpan…" : "Simpan bobot"}
      </button>
    </form>
  );
}
