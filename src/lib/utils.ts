/** Gabungkan className secara kondisional. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Format angka dengan pemisah ribuan gaya Indonesia. */
export function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}
