"use client";

import { useActionState } from "react";
import { changePasswordAction } from "@/app/(auth)/actions";
import { initialAuthState } from "@/lib/auth/types";
import { changePasswordSchema } from "@/lib/validation/auth";
import { FormAlert, PasswordField, SubmitButton } from "./FormFields";
import { useValidatedForm } from "./useValidatedForm";

export function ChangePasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, initialAuthState);
  const { errors, onSubmit, onChange } = useValidatedForm(changePasswordSchema, state.fieldErrors);

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="space-y-5">
      {state.status === "error" && state.message && <FormAlert type="error">{state.message}</FormAlert>}
      {state.status === "success" && state.message && <FormAlert type="success">{state.message}</FormAlert>}
      <PasswordField
        label="Password saat ini"
        name="currentPassword"
        autoComplete="current-password"
        error={errors.currentPassword}
        required
      />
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
      <SubmitButton pendingText="Menyimpan...">Ganti Password</SubmitButton>
    </form>
  );
}
