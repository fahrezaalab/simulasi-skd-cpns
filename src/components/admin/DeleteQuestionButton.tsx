"use client";

import { useActionState, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteQuestionAction, type DeleteState } from "@/app/(admin)/admin/soal/actions";

const initial: DeleteState = { status: "idle" };

/** Hapus dengan konfirmasi dua langkah (tanpa dialog browser). */
export function DeleteQuestionButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, action, pending] = useActionState(deleteQuestionAction, initial);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
        aria-label="Hapus soal"
      >
        <Trash2 className="h-3.5 w-3.5" /> Hapus
      </button>
    );
  }

  return (
    <form action={action} className="inline-flex flex-col items-end gap-1">
      <input type="hidden" name="id" value={id} />
      <span className="flex items-center gap-1">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-70"
        >
          {pending && <Loader2 className="h-3 w-3 animate-spin" />} Ya, hapus
        </button>
        <button type="button" onClick={() => setConfirming(false)} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">
          Batal
        </button>
      </span>
      {state.status === "error" && <span className="max-w-56 text-right text-xs text-red-600">{state.message}</span>}
    </form>
  );
}
