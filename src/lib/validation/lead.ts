import { z } from "zod";

export const MARKET_OPTIONS = [
  { value: "forex", label: "Forex" },
  { value: "crypto", label: "Kripto" },
  { value: "indices", label: "Endeksler" },
  { value: "futures", label: "Vadeli işlemler" },
  { value: "stocks", label: "Hisse senetleri" },
  { value: "other", label: "Diğer / henüz karar vermedim" },
] as const;

export const EXPERIENCE_OPTIONS = [
  { value: "beginner", label: "Yeni başlıyorum" },
  { value: "intermediate", label: "Bir süredir işlem yapıyorum" },
  { value: "advanced", label: "Deneyimliyim, istikrar arıyorum" },
] as const;

const emptyToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

export const leadFormSchema = z.object({
  email: z
    .string({ error: "E-posta adresini yaz." })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Geçerli bir e-posta adresi yaz." }).max(254)),
  name: z.preprocess(emptyToUndefined, z.string().trim().max(80).optional()),
  marketInterest: z.preprocess(
    emptyToUndefined,
    z.enum(MARKET_OPTIONS.map((o) => o.value)).optional(),
  ),
  experienceLevel: z.preprocess(
    emptyToUndefined,
    z.enum(EXPERIENCE_OPTIONS.map((o) => o.value)).optional(),
  ),
  // İşaretlenmemiş checkbox formda hiç gönderilmez.
  marketingEmail: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
  // Bot tuzağı: gerçek kullanıcı bu alanı göremez ve doldurmaz.
  website: z.preprocess(emptyToUndefined, z.string().optional()),
});

export type LeadFormInput = z.infer<typeof leadFormSchema>;

export const loginFormSchema = leadFormSchema.pick({ email: true, website: true });

/**
 * FormData'dan zod girdisine; tekrar eden alanlar son değeri alır.
 * React'in iç alanları ($ACTION_...) dahil edilmez.
 */
export function formDataToObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  }
  return out;
}
