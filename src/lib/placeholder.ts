/** İçerikte doldurulmamış alanlar: "[Ad Soyad]", "[PLACEHOLDER] …" gibi köşeli parantezli metinler. */
export function isPlaceholder(value: string | null | undefined): boolean {
  if (!value) return false;
  // Markdown bağlantıları ([metin](adres)) ve liste başındaki görev kutuları yer tutucu değildir.
  const text = value.replace(/^\s*[-*]\s+\[[ xX]\]/gm, "");
  return /\[[^\]\n]+\](?!\()/.test(text);
}

/** Dolu değeri döner; boş ya da yer tutucuysa null. */
export function filled(value: string | null | undefined): string | null {
  return value && !isPlaceholder(value) ? value : null;
}
