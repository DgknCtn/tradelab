import { z } from "zod";
import { leadFormSchema } from "./lead";

/** Hesap ayarları: kayıt formundaki isteğe bağlı profil alanlarıyla aynı kurallar. */
export const profileFormSchema = leadFormSchema.pick({
  name: true,
  marketInterest: true,
  experienceLevel: true,
});
export type ProfileFormInput = z.infer<typeof profileFormSchema>;

export const communicationSchema = z.object({
  scope: z.enum(["marketing", "reminders"]),
  enabled: z.boolean(),
});

/** Silme talebi yanlışlıkla gönderilmesin diye yazılması istenen kelime (tr-TR büyük harf). */
export const DELETE_CONFIRMATION = "SİL";

export function isDeleteConfirmed(value: unknown): boolean {
  return (
    typeof value === "string" && value.trim().toLocaleUpperCase("tr-TR") === DELETE_CONFIRMATION
  );
}
