/** Yönetim panelinde gösterilen Türkçe etiketler. */

export const STAGE_LABELS: Record<string, string> = {
  new: "Yeni kayıt",
  email_verified: "E-posta doğrulandı",
  course_started: "Kursa başladı",
  course_completed: "Kursu tamamladı",
  mentorship_viewed: "Mentorluğu inceledi",
  checkout_started: "Checkout başlattı",
  customer: "Müşteri",
  onboarded: "Onboarding tamam",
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
  onboarded: "Onboarding tamam",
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
