import { z } from "zod";
import { MARKET_OPTIONS } from "./lead";

/** Onboarding: hedef ve planlama bilgisi. Hesap bakiyesi/giriş bilgisi gibi hassas veri istenmez (claude.md 5.1). */

export const EXPERIENCE_DURATION = [
  { value: "none", label: "Henüz gerçek işlem yapmadım" },
  { value: "lt6m", label: "6 aydan az" },
  { value: "6m-2y", label: "6 ay – 2 yıl" },
  { value: "gt2y", label: "2 yıldan fazla" },
] as const;

export const WEEKLY_HOURS = [
  { value: "1-3", label: "1–3 saat" },
  { value: "3-6", label: "3–6 saat" },
  { value: "6+", label: "6 saatten fazla" },
] as const;

export const AVAILABILITY = [
  { value: "weekday_morning", label: "Hafta içi gündüz" },
  { value: "weekday_evening", label: "Hafta içi akşam" },
  { value: "weekend", label: "Hafta sonu" },
] as const;

const values = <T extends readonly { value: string }[]>(opts: T) =>
  opts.map((o) => o.value) as [T[number]["value"], ...T[number]["value"][]];

export const onboardingSchema = z.object({
  goal: z
    .string({ error: "Hedefini kısaca yaz." })
    .trim()
    .min(10, { error: "Hedefini biraz daha açık yaz (en az 10 karakter)." })
    .max(1000),
  experience: z.enum(values(EXPERIENCE_DURATION), { error: "Deneyim süreni seç." }),
  markets: z.array(z.enum(values(MARKET_OPTIONS))).max(MARKET_OPTIONS.length),
  challenge: z.string().trim().max(1000).optional(),
  weeklyHours: z.enum(values(WEEKLY_HOURS), { error: "Haftalık ayırabileceğin süreyi seç." }),
  availability: z
    .array(z.enum(values(AVAILABILITY)))
    .min(1, { error: "En az bir uygun zaman aralığı seç." }),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

/** Çoklu seçimli alanları dizi olarak okur. */
export function onboardingFromFormData(fd: FormData) {
  const str = (k: string) => {
    const v = fd.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    goal: str("goal"),
    experience: str("experience"),
    markets: fd.getAll("markets").filter((v): v is string => typeof v === "string"),
    challenge: str("challenge") || undefined,
    weeklyHours: str("weeklyHours"),
    availability: fd.getAll("availability").filter((v): v is string => typeof v === "string"),
  };
}
