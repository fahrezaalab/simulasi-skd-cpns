/** Cek apakah env wajib untuk autentikasi sudah diisi. */
export function isAuthConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET);
}
