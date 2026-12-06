"use client";

import { useState } from "react";
import type { z } from "zod";
import { toFieldErrors, type FieldErrors } from "@/lib/validation/auth";

/**
 * Validasi di sisi client sebelum form dikirim ke Server Action.
 * Server tetap memvalidasi ulang dengan skema yang sama.
 */
export function useValidatedForm(schema: z.ZodType, serverErrors?: FieldErrors) {
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const result = schema.safeParse(data);
    if (!result.success) {
      e.preventDefault();
      setClientErrors(toFieldErrors(result.error));
    } else {
      setClientErrors(null);
    }
  };

  /** Hapus error sebuah field saat pengguna mulai mengetik ulang. */
  const onChange = (e: React.FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name;
    if (clientErrors?.[name]) setClientErrors({ ...clientErrors, [name]: undefined });
  };

  const errors: FieldErrors = clientErrors ?? serverErrors ?? {};
  return { errors, onSubmit, onChange };
}
