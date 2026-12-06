"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/app/(auth)/actions";
import { initialAuthState } from "@/lib/auth/types";
import { registerSchema } from "@/lib/validation/auth";
import { FormAlert, PasswordField, SubmitButton, TextField } from "./FormFields";
import { useValidatedForm } from "./useValidatedForm";

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialAuthState);
  const { errors, onSubmit, onChange } = useValidatedForm(registerSchema, state.fieldErrors);

  if (state.status === "success") {
    return (
      <div className="space-y-6">
        <FormAlert type="success">{state.message}</FormAlert>
        <Link href="/login" className="block text-center text-sm font-semibold text-navy-700 hover:text-navy-900">
          Ke halaman masuk
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="space-y-5">
      {state.message && <FormAlert type="error">{state.message}</FormAlert>}
      <TextField
        label="Nama lengkap"
        name="fullName"
        autoComplete="name"
        placeholder="Sesuai identitas"
        defaultValue={state.values?.fullName}
        error={errors.fullName}
        required
      />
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
      <PasswordField
        label="Password"
        name="password"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        hint="Minimal 8 karakter, kombinasi huruf dan angka."
        error={errors.password}
        required
      />
      <PasswordField
        label="Konfirmasi password"
        name="confirmPassword"
        autoComplete="new-password"
        placeholder="Ulangi password"
        error={errors.confirmPassword}
        required
      />
      <SubmitButton pendingText="Mendaftarkan...">Daftar Sekarang</SubmitButton>
      <p className="text-center text-sm text-slate-600">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-navy-700 hover:text-navy-900">
          Masuk
        </Link>
      </p>
    </form>
  );
}
