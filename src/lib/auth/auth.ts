import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { siteConfig } from "@/config/site";
import { resetPasswordEmail, sendMail } from "@/lib/email";

/** Konfigurasi Better Auth: email + password, sesi disimpan di database. */
export const auth = betterAuth({
  appName: siteConfig.name,
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
    schema: {
      users: schema.users,
      sessions: schema.sessions,
      accounts: schema.accounts,
      verifications: schema.verifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 72,
    autoSignIn: true,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 60 * 60,
    sendResetPassword: async ({ user, url }) => {
      const mail = resetPasswordEmail(user.name, url);
      await sendMail({ to: user.email, ...mail });
    },
  },
  user: {
    additionalFields: {
      // input: false → tidak bisa diisi/diubah dari request pengguna.
      role: { type: "string", defaultValue: "peserta", input: false },
      isActive: { type: "boolean", defaultValue: true, input: false },
      mustChangePassword: { type: "boolean", defaultValue: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 hari
    updateAge: 60 * 60 * 24, // perpanjang tiap 1 hari aktivitas
  },
  databaseHooks: {
    session: {
      create: {
        // Akun yang dinonaktifkan admin tidak bisa membuat sesi (tidak bisa masuk).
        before: async (session) => {
          const [u] = await db
            .select({ isActive: schema.users.isActive })
            .from(schema.users)
            .where(eq(schema.users.id, session.userId))
            .limit(1);
          if (u && !u.isActive) throw new APIError("FORBIDDEN", { message: "ACCOUNT_DISABLED", code: "ACCOUNT_DISABLED" });
        },
      },
    },
  },
  rateLimit: { enabled: true, window: 60, max: 30 },
  plugins: [nextCookies()], // wajib terakhir: agar Server Action bisa menyetel cookie sesi
});

export type Session = typeof auth.$Infer.Session;
