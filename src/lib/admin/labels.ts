/** Yönetim panelinde gösterilen Türkçe etiketler. */
import { EXPERIENCE_OPTIONS, MARKET_OPTIONS } from "@/lib/validation/lead";
import { AVAILABILITY, EXPERIENCE_DURATION, WEEKLY_HOURS } from "@/lib/validation/onboarding";

const byValue = (options: readonly { value: string; label: string }[]): Record<string, string> =>
  Object.fromEntries(options.map((o) => [o.value, o.label]));

export const MARKET_LABELS = byValue(MARKET_OPTIONS);
export const EXPERIENCE_LABELS = byValue(EXPERIENCE_OPTIONS);

/** Onboarding formundaki seçim değerleri → etiket. */
export const ONBOARDING_VALUE_LABELS: Record<string, Record<string, string>> = {
  markets: MARKET_LABELS,
  experience: byValue(EXPERIENCE_DURATION),
  weeklyHours: byValue(WEEKLY_HOURS),
  availability: byValue(AVAILABILITY),
};

export const STAGE_LABELS: Record<string, string> = {
  new: "Yeni kayıt",
  email_verified: "E-posta doğrulandı",
  course_started: "Kursa başladı",
  course_completed: "Kursu tamamladı",
  mentorship_viewed: "Mentorluğu inceledi",
  checkout_started: "Ödemeye geçti",
  customer: "Müşteri",
  onboarded: "Başlangıç formu tamam",
  refunded: "İade",
  consent_withdrawn: "İzni geri çekti",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Bekliyor",
  paid: "Ödendi",
  failed: "Başarısız",
  cancelled: "İptal",
  refunded: "İade edildi",
};

export const CONSENT_LABELS: Record<string, string> = {
  privacy_notice: "Aydınlatma metni",
  terms: "Kullanım koşulları",
  distance_sales: "Mesafeli satış",
  marketing_email: "Pazarlama e-postası",
  marketing_whatsapp: "Pazarlama WhatsApp",
  course_reminders: "Kurs hatırlatmaları",
};

export const ENROLLMENT_LABELS: Record<string, string> = {
  active: "Aktif",
  onboarded: "Başlangıç formu tamam",
  completed: "Tamamlandı",
  revoked: "Erişim kapatıldı",
};

export const ONBOARDING_LABELS: Record<string, string> = {
  goal: "Hedef",
  experience: "Deneyim",
  markets: "Piyasalar",
  challenge: "Zorlandığı konu",
  weeklyHours: "Haftalık süre",
  availability: "Uygun zamanlar",
  submittedAt: "Gönderim",
};

export const EMAIL_LABELS: Record<string, string> = {
  order_confirmation: "Sipariş onayı",
  course_completed: "Kurs tamamlandı",
  course_day1: "Kurs kullanımı (1. gün)",
  course_day3: "Öğrenme notu (3. gün)",
  course_reminder: "Kurs hatırlatması",
  mentorship_followup: "Mentorluk takibi",
};
