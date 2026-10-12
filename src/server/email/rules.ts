/**
 * E-posta akışı kuralları (claude.md 5.3). Saf fonksiyon: gönderim anında kullanıcının
 * GÜNCEL durumuna bakarak e-postanın gönderilip gönderilmeyeceğine karar verir.
 * Örn. kursu bitirmiş birine "tamamlamadın" hatırlatması gitmez.
 */

export const EMAIL_TEMPLATES = [
  "order_confirmation", // işlemsel
  "course_completed", // işlemsel (mentorluk paragrafı yalnız pazarlama izniyle)
  "course_day1", // hizmet: kursun nasıl kullanılacağı
  "course_day3", // hizmet: bir öğrenme noktası + sıradaki ders
  "course_reminder", // hizmet: yarım kalan kursa dönüş
  "mentorship_followup", // pazarlama: yalnız açık izinle
] as const;
export type EmailTemplate = (typeof EMAIL_TEMPLATES)[number];

export type EmailCategory = "transactional" | "reminder" | "marketing";

export const TEMPLATE_CATEGORY: Record<EmailTemplate, EmailCategory> = {
  order_confirmation: "transactional",
  course_completed: "transactional",
  course_day1: "reminder",
  course_day3: "reminder",
  course_reminder: "reminder",
  mentorship_followup: "marketing",
};

/** Kayıttan itibaren gecikmeler (claude.md 5.3: +1 gün, +3 gün; hatırlatma +7 gün). */
export const SIGNUP_SEQUENCE: { template: EmailTemplate; delayHours: number }[] = [
  { template: "course_day1", delayHours: 24 },
  { template: "course_day3", delayHours: 72 },
  { template: "course_reminder", delayHours: 24 * 7 },
];
export const MENTORSHIP_FOLLOWUP_DELAY_HOURS = 48;

export type RecipientState = {
  accountActive: boolean;
  emailVerified: boolean;
  marketingConsent: boolean;
  remindersEnabled: boolean;
  courseStarted: boolean;
  courseCompleted: boolean;
  isCustomer: boolean;
};

export type Decision = { send: true } | { send: false; reason: string };

export function decideEmail(template: EmailTemplate, s: RecipientState): Decision {
  if (!s.accountActive) return { send: false, reason: "account_inactive" };
  const category = TEMPLATE_CATEGORY[template];

  if (category === "transactional") return { send: true };
  if (!s.emailVerified) return { send: false, reason: "email_not_verified" };

  if (category === "marketing") {
    if (!s.marketingConsent) return { send: false, reason: "no_marketing_consent" };
    if (s.isCustomer) return { send: false, reason: "already_customer" };
    return { send: true };
  }

  // Hatırlatmalar
  if (!s.remindersEnabled) return { send: false, reason: "reminders_disabled" };
  if (s.courseCompleted) return { send: false, reason: "course_completed" };
  if (template === "course_day1" && s.courseStarted) {
    return { send: false, reason: "course_already_started" };
  }
  return { send: true };
}
