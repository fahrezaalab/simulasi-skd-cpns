"use client";

import { useActionState } from "react";
import { saveAdminContactAction } from "@/app/(admin)/admin/pengaturan/actions";
import type { PassingGradeState } from "@/app/(admin)/admin/pengaturan/actions";
import { FormAlert } from "@/components/auth/FormFields";

export function AdminContactForm({ value }: { value: string }) {
  const [state, action, pending] = useActionState<PassingGradeState, FormData>(saveAdminContactAction, { status: "idle" });
  return (
    <form action={action} className="space-y-4">
      {state.status === "ok" && <FormAlert type="success">{state.message}</FormAlert>}
      {state.status === "error" && <FormAlert type="error">{state.message}</FormAlert>}
      <label className="block text-sm">
        <span className="font-medium text-slate-700">Kontak admin</span>
        <textarea name="text" defaultValue={value} rows={3} maxLength={300} placeholder="Contoh: WhatsApp 08xx-xxxx-xxxx atau email admin@contoh.id" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
      </label>
      <button type="submit" disabled={pending} className="rounded-xl bg-navy-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60">{pending ? "Menyimpan…" : "Simpan kontak"}</button>
    </form>
  );
}
