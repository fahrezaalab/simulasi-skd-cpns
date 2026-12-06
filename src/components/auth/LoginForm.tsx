"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/app/(auth)/actions";
import { initialAuthState } from "@/lib/auth/types";
import { loginSchema } from "@/lib/validation/auth";
import { FormAlert, PasswordField, SubmitButton, TextField } from "./FormFields";
import { useValidatedForm } from "./useValidatedForm";

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialAuthState);
  const { errors, onSubmit: validate, onChange } = useValidatedForm(loginSchema, state.fieldErrors);

  // Halaman tujuan setelah login diambil dari ?next= (divalidasi ulang di server).
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const input = e.currentTarget.elements.namedItem("next") as HTMLInputElement | null;
    if (input) input.value = new URLSearchParams(window.location.search).get("next") ?? "";
    validate(e);
  };

  return (
    <form action={formAction} onSubmit={onSubmit} onChange={onChange} noValidate className="space-y-5">
      {state.message && <FormAlert type="error">{state.message}</FormAlert>}
      <input type="hidden" name="next" defaultValue="" />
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
      <div>
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Password kamu"
          error={errors.password}
          required
        />
        <div className="mt-2 text-right">
          <Link href="/lupa-password" className="text-sm font-medium text-navy-600 hover:text-navy-800">
            Lupa password?
          </Link>
        </div>
      </div>
      <SubmitButton pendingText="Memproses...">Masuk</SubmitButton>
      <p className="text-center text-sm text-slate-600">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-navy-700 hover:text-navy-900">
          Daftar gratis
        </Link>
      </p>
    </form>
  );
}
