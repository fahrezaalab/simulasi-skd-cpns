import { isSupabaseConfigured } from "@/lib/supabase/env";
import { FormAlert } from "./FormFields";

/** Peringatan untuk developer bila env Supabase belum diisi. */
export function ConfigNotice() {
  if (isSupabaseConfigured()) return null;
  return (
    <div className="mb-6">
      <FormAlert type="info">
        <strong>Mode pengembangan:</strong> Supabase belum dikonfigurasi. Salin <code>.env.example</code> ke{" "}
        <code>.env.local</code> lalu isi URL dan anon key agar login berfungsi.
      </FormAlert>
    </div>
  );
}
