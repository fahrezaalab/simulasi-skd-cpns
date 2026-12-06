"use client";

import { useActionState } from "react";
import Link from "next/link";
import { forgotPasswordAction } from "@/app/(auth)/actions";
import { initialAuthState } from "@/lib/auth/types";
import { forgotPasswordSchema } from "@/lib/validation/auth";
import { FormAlert, SubmitButton, TextField } from "./FormFields";
import { useValidatedForm } from "./useValidatedForm";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, initialAuthState);
  const { errors, onSubmit, onChange } = useValidatedForm(forgotPasswordSchema, state.fieldErrors);

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="space-y-5">
      {state.message && <FormAlert type={state.status === "success" ? "success" : "error"}>{state.message}</FormAlert>}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="nama@email.com"
        defaultValue={state.values?.email}
        error={errors.email}
        required
      />
      <SubmitButton pendingText="Mengirim...">Kirim Tautan Reset</SubmitButton>
      <p className="text-center text-sm text-slate-600">
        Ingat password?{" "}
        <Link href="/login" className="font-semibold text-navy-700 hover:text-navy-900">
          Kembali masuk
        </Link>
      </p>
    </form>
  );
}
