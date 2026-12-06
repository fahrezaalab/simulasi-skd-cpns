import type { FieldErrors } from "@/lib/validation/auth";

/** State yang dikembalikan Server Action form autentikasi. */
export interface AuthFormState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: FieldErrors;
  /** Nilai input non-rahasia untuk diisi ulang setelah error. */
  values?: Record<string, string>;
}

export const initialAuthState: AuthFormState = { status: "idle" };
