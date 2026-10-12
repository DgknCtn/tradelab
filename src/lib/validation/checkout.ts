import { z } from "zod";

const required = (label: string, max: number) =>
  z
    .string({ error: `${label} gerekli.` })
    .trim()
    .min(1, { error: `${label} gerekli.` })
    .max(max, { error: `${label} en fazla ${max} karakter olabilir.` });

/** Türkiye cep telefonu → +905XXXXXXXXX; boşsa undefined. */
export function normalizeTrPhone(raw: string): string | undefined | null {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return undefined;
  const local = digits.replace(/^(90|0)/, "");
  return /^5\d{9}$/.test(local) ? `+90${local}` : null;
}

export const checkoutFormSchema = z.object({
  firstName: required("Ad", 50),
  lastName: required("Soyad", 50),
  city: required("Şehir", 50),
  address: required("Adres", 200).pipe(z.string().min(5, { error: "Adresi biraz daha açık yaz." })),
  phone: z
    .string()
    .optional()
    .transform((v, ctx) => {
      const n = normalizeTrPhone(v ?? "");
      if (n === null) {
        ctx.addIssue({ code: "custom", message: "Geçerli bir cep telefonu yaz (5XX XXX XX XX)." });
        return z.NEVER;
      }
      return n;
    }),
  acceptContract: z.literal("on", {
    error: "Devam etmek için sözleşmeyi ve ön bilgilendirme formunu onaylaman gerekiyor.",
  }),
  idempotencyKey: z.uuid({ error: "Form süresi doldu, sayfayı yenile." }),
});

export type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;

/**
 * Giriş/kayıt sonrası dönülecek adres. Yalnız site içi göreli yollar kabul edilir
 * (açık yönlendirme / open redirect engeli).
 */
export function safeNextPath(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  return /^\/(?![/\\])[\w\-/.]*$/.test(value) && !value.includes("..") ? value : undefined;
}
