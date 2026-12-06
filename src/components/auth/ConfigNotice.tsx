import { isAuthConfigured } from "@/lib/auth/config";
import { FormAlert } from "./FormFields";

/** Peringatan untuk developer bila env database/auth belum diisi. */
export function ConfigNotice() {
  if (isAuthConfigured()) return null;
  return (
    <div className="mb-6">
      <FormAlert type="info">
        <strong>Mode pengembangan:</strong> database belum dikonfigurasi. Salin <code>.env.example</code> ke{" "}
        <code>.env.local</code>, isi <code>DATABASE_URL</code> dan <code>BETTER_AUTH_SECRET</code>, lalu jalankan{" "}
        <code>npm run db:migrate</code>.
      </FormAlert>
    </div>
  );
}
