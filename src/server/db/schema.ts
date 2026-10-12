import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// Supabase notu: tüm tablolarda RLS açık ve hiç policy yok. Böylece Supabase Data API
// (anon/authenticated rolleri) hiçbir satıra erişemez; uygulama sunucudan postgres
// rolüyle bağlandığı için (RLS bypass) etkilenmez. Yeni tablolarda .enableRLS() unutmayın.

// ---------------------------------------------------------------------------
// Enum'lar
// ---------------------------------------------------------------------------

export const userRole = pgEnum("user_role", ["user", "admin"]);
export const accountStatus = pgEnum("account_status", ["active", "suspended", "deleted"]);

/** CRM ana durumu (claude.md 5.2). Ayrıntılı geçmiş analytics_events'te tutulur. */
export const leadStage = pgEnum("lead_stage", [
  "new",
  "email_verified",
  "course_started",
  "course_completed",
  "mentorship_viewed",
  "checkout_started",
  "customer",
  "onboarded",
  "refunded",
  "consent_withdrawn",
]);

export const consentType = pgEnum("consent_type", [
  "privacy_notice", // KVKK aydınlatma metni okundu
  "terms",
  "distance_sales", // mesafeli satış sözleşmesi
  "marketing_email",
  "marketing_whatsapp",
  // İzin değil tercih: kurs hatırlatma e-postaları varsayılan açık, "withdrawn" ile kapanır.
  "course_reminders",
]);
export const consentStatus = pgEnum("consent_status", ["granted", "withdrawn"]);

export const marketInterest = pgEnum("market_interest", [
  "forex",
  "crypto",
  "indices",
  "futures",
  "stocks",
  "other",
]);
export const experienceLevel = pgEnum("experience_level", ["beginner", "intermediate", "advanced"]);

export const contentStatus = pgEnum("content_status", ["draft", "published", "archived"]);
export const lessonProgressStatus = pgEnum("lesson_progress_status", ["started", "completed"]);

export const orderStatus = pgEnum("order_status", [
  "pending",
  "paid",
  "failed",
  "cancelled",
  "refunded",
]);
export const paymentStatus = pgEnum("payment_status", [
  "initiated",
  "succeeded",
  "failed",
  "refunded",
]);
export const enrollmentStatus = pgEnum("enrollment_status", [
  "active",
  "onboarded",
  "completed",
  "revoked",
]);

export const dataRequestType = pgEnum("data_request_type", ["export", "delete"]);
export const dataRequestStatus = pgEnum("data_request_status", [
  "pending",
  "completed",
  "rejected",
]);

// ---------------------------------------------------------------------------
// Kullanıcı ve Auth.js tabloları
// Auth.js Drizzle adapter'ı users/accounts/sessions/verificationTokens
// tablolarında belirli property adları bekler (name, email, emailVerified, image).
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified_at", { withTimezone: true, mode: "date" }),
  image: text("image"),
  role: userRole("role").notNull().default("user"),
  accountStatus: accountStatus("account_status").notNull().default("active"),
  leadStage: leadStage("lead_stage").notNull().default("new"),
  ...timestamps,
}).enableRLS();

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })],
).enableRLS();

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { withTimezone: true, mode: "date" }).notNull(),
}).enableRLS();

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { withTimezone: true, mode: "date" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
).enableRLS();

// ---------------------------------------------------------------------------
// İzinler ve lead profili
// ---------------------------------------------------------------------------

/**
 * Append-only: izin geri çekme yeni bir "withdrawn" satırıdır, güncelleme yapılmaz.
 * Bir türün geçerli durumu, o türün en son satırıdır.
 */
export const consents = pgTable(
  "consents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    consentType: consentType("consent_type").notNull(),
    status: consentStatus("status").notNull(),
    capturedAt: timestamp("captured_at", { withTimezone: true }).notNull().defaultNow(),
    source: text("source").notNull(), // ör. "signup_form", "unsubscribe_link", "account_settings"
    policyVersion: text("policy_version").notNull(),
  },
  (t) => [index("consents_user_type_idx").on(t.userId, t.consentType, t.capturedAt)],
).enableRLS();

export const leadProfiles = pgTable("lead_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  marketInterest: marketInterest("market_interest"),
  experienceLevel: experienceLevel("experience_level"),
  learningGoal: text("learning_goal"),
  acquisitionSource: text("acquisition_source"), // utm_source
  campaignTag: text("campaign_tag"), // utm_campaign / içerik etiketi
  attribution: jsonb("attribution").$type<Record<string, string>>(), // first-touch UTM seti
  ...timestamps,
}).enableRLS();

// ---------------------------------------------------------------------------
// Kurs
// ---------------------------------------------------------------------------

export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  status: contentStatus("status").notNull().default("draft"),
  version: integer("version").notNull().default(1),
  isFree: boolean("is_free").notNull().default(true),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  ...timestamps,
}).enableRLS();

export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    contentReference: text("content_reference"), // video servisindeki ID
    body: text("body"), // ders metni (markdown)
    durationSeconds: integer("duration_seconds"),
    position: integer("position").notNull(),
    status: contentStatus("status").notNull().default("draft"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("lessons_course_slug_uq").on(t.courseId, t.slug),
    index("lessons_course_position_idx").on(t.courseId, t.position),
  ],
).enableRLS();

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    status: lessonProgressStatus("status").notNull().default("started"),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
).enableRLS();

export type BillingInfo = {
  firstName: string;
  lastName: string;
  city: string;
  address: string;
  phone?: string;
};

// ---------------------------------------------------------------------------
// Mentorluk, sipariş, ödeme, erişim
// Tutarlar kuruş cinsinden (minor unit) integer tutulur.
// Kart verisi hiçbir tabloda saklanmaz.
// ---------------------------------------------------------------------------

export const mentorshipPrograms = pgTable("mentorship_programs", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  price: integer("price").notNull(), // kuruş
  currency: text("currency").notNull().default("TRY"),
  durationWeeks: integer("duration_weeks"),
  status: contentStatus("status").notNull().default("draft"),
  ...timestamps,
}).enableRLS();

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => mentorshipPrograms.id, { onDelete: "restrict" }),
    amount: integer("amount").notNull(), // sipariş anındaki fiyat (kuruş)
    currency: text("currency").notNull(),
    orderStatus: orderStatus("order_status").notNull().default("pending"),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    /** Fatura için asgari bilgiler (ad, soyad, şehir, adres). Kart verisi değil. */
    billing: jsonb("billing").$type<BillingInfo>(),
    ...timestamps,
  },
  (t) => [index("orders_user_idx").on(t.userId)],
).enableRLS();

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "restrict" }),
    provider: text("provider").notNull(), // "iyzico"
    providerReference: text("provider_reference").unique(), // ödeme formu token'ı
    providerPaymentId: text("provider_payment_id"), // sağlayıcının ödeme ID'si (iade için)
    redirectUrl: text("redirect_url"), // sağlayıcının ödeme sayfası (çift gönderimde tekrar kullanılır)
    failureReason: text("failure_reason"),
    paymentStatus: paymentStatus("payment_status").notNull().default("initiated"),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("payments_order_idx").on(t.orderId)],
).enableRLS();

export const enrollments = pgTable(
  "enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => mentorshipPrograms.id, { onDelete: "restrict" }),
    orderId: uuid("order_id")
      .notNull()
      .unique() // bir sipariş en fazla bir erişim üretir
      .references(() => orders.id, { onDelete: "restrict" }),
    enrollmentStatus: enrollmentStatus("enrollment_status").notNull().default("active"),
    onboardingData: jsonb("onboarding_data").$type<Record<string, unknown>>(),
    ...timestamps,
  },
  (t) => [index("enrollments_user_idx").on(t.userId)],
).enableRLS();

/** Ödeme bildirimlerinin tekrar işlenmesini engeller. */
export const webhookEvents = pgTable(
  "webhook_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provider: text("provider").notNull(),
    externalId: text("external_id").notNull(),
    payloadHash: text("payload_hash").notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
    processedAt: timestamp("processed_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("webhook_events_provider_external_uq").on(t.provider, t.externalId)],
).enableRLS();

// ---------------------------------------------------------------------------
// E-posta, KVKK talepleri, analitik
// ---------------------------------------------------------------------------

export const emailJobs = pgTable(
  "email_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    template: text("template").notNull(),
    dedupeKey: text("dedupe_key").notNull().unique(), // ör. "<userId>:welcome_day1"
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    attempts: integer("attempts").notNull().default(0),
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("email_jobs_due_idx")
      .on(t.scheduledAt)
      .where(sql`${t.sentAt} is null and ${t.cancelledAt} is null`),
  ],
).enableRLS();

export const dataRequests = pgTable("data_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  type: dataRequestType("type").notNull(),
  status: dataRequestStatus("status").notNull().default("pending"),
  note: text("note"),
  requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
}).enableRLS();

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    anonymousId: text("anonymous_id"),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    eventName: text("event_name").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
    properties: jsonb("properties").$type<Record<string, unknown>>(),
    attribution: jsonb("attribution").$type<Record<string, string>>(),
  },
  (t) => [
    index("analytics_events_name_time_idx").on(t.eventName, t.occurredAt),
    index("analytics_events_user_idx").on(t.userId),
  ],
).enableRLS();

/**
 * Sabit pencereli hız sınırlama sayaçları (ör. magic link gönderimi).
 * Anahtar ham IP/e-posta değil, AUTH_SECRET ile tuzlanmış özettir.
 */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
}).enableRLS();
