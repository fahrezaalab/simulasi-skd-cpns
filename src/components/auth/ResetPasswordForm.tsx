"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/app/(auth)/actions";
import { initialAuthState } from "@/lib/auth/types";
import { resetPasswordSchema } from "@/lib/validation/auth";
import { FormAlert, PasswordField, SubmitButton } from "./FormFields";
import { useValidatedForm } from "./useValidatedForm";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(resetPasswordAction, initialAuthState);
  const { errors, onSubmit, onChange } = useValidatedForm(resetPasswordSchema, state.fieldErrors);

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="space-y-5">
      {state.message && <FormAlert type="error">{state.message}</FormAlert>}
      <input type="hidden" name="token" value={token} />
      <PasswordField
        label="Password baru"
        name="password"
        autoComplete="new-password"
        hint="Minimal 8 karakter, kombinasi huruf dan angka."
        error={errors.password}
        required
      />
      <PasswordField
        label="Konfirmasi password baru"
        name="confirmPassword"
        autoComplete="new-password"
        error={errors.confirmPassword}
        required
      />
      <SubmitButton pendingText="Menyimpan...">Simpan Password Baru</SubmitButton>
    </form>
  );
}
