/**
 * Analitik olay adları — claude.md 9.3 isimlendirme standardı.
 * Yeni olay eklerken buraya ekleyin; serbest string kullanmayın.
 */
export const ANALYTICS_EVENTS = [
  "landing_page_view",
  "lead_form_started",
  "lead_form_completed",
  "email_verified",
  "course_started",
  "lesson_completed",
  "course_completed",
  "mentorship_page_viewed",
  "checkout_started",
  "payment_succeeded",
  "payment_failed",
  "enrollment_activated",
  "refund_requested",
  "refund_completed",
  "consent_withdrawn",
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

export function isAnalyticsEventName(value: string): value is AnalyticsEventName {
  return (ANALYTICS_EVENTS as readonly string[]).includes(value);
}
