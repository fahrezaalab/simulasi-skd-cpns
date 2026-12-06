"use client";

import { useActionState } from "react";
import { Loader2, Upload } from "lucide-react";
import { importQuestionsAction, type ImportState } from "@/app/(admin)/admin/soal/actions";
import { FormAlert } from "@/components/auth/FormFields";

export function ImportForm() {
  const [state, action, pending] = useActionState<ImportState, FormData>(importQuestionsAction, { status: "idle" });

  return (
    <form action={action} className="space-y-4">
      {state.message && <FormAlert type={state.status === "success" ? "success" : "error"}>{state.message}</FormAlert>}
      {state.errors && state.errors.length > 0 && (
        <div className="max-h-72 overflow-auto rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">Baris yang perlu diperbaiki:</p>
          <ul className="mt-2 space-y-1 text-sm text-red-700">
            {state.errors.map((er, i) => (
              <li key={i}>
                <strong>Baris {er.row}:</strong> {er.message}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <label htmlFor="file" className="mb-1.5 block text-sm font-medium text-navy-900">Berkas Excel (.xlsx)</label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          required
          className="block w-full rounded-xl border border-slate-300 bg-white text-sm file:mr-4 file:cursor-pointer file:border-0 file:bg-navy-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-navy-700 hover:file:bg-navy-100"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-navy-700 px-6 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-70"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {pending ? "Mengimpor..." : "Impor soal"}
      </button>
    </form>
  );
}
