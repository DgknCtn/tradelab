import "server-only";
import { and, eq } from "drizzle-orm";
import { serverEnv } from "@/env";
import { founder } from "@/content/landing";
import { LEGAL_DOCS } from "@/content/legal";
import { mentorshipContent } from "@/content/mentorship";
import { SITE } from "@/content/site";
import { isPlaceholder } from "@/lib/placeholder";
import { db, schema } from "@/server/db";
import { getPublishedProgram } from "@/server/mentorship/queries";

export type LaunchItem = {
  label: string;
  done: boolean;
  /** Eksikse ne yapılacağı. */
  fix: string;
  /** false: yayını engellemez, önerilir. */
  required: boolean;
  href?: string;
};

/** Yayından önce tamamlanması gerekenler; durum içerik, ortam ve veritabanından okunur. */
export async function getLaunchChecklist(): Promise<LaunchItem[]> {
  const env = serverEnv();
  const [program, lessons] = await Promise.all([
    getPublishedProgram(),
    db
      .select({ body: schema.lessons.body, video: schema.lessons.contentReference })
      .from(schema.lessons)
      .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
      .where(and(eq(schema.lessons.status, "published"), eq(schema.courses.status, "published"))),
  ]);
  const emptyLessons = lessons.filter((l) => !l.video && (!l.body || isPlaceholder(l.body)));
  const legalDrafts = LEGAL_DOCS.filter((d) =>
    d.sections.some((s) => s.paragraphs.some(isPlaceholder)),
  );
  const m = mentorshipContent;
  const mentorshipGaps = [
    ...m.suitableFor,
    ...m.prerequisites,
    ...m.format.map((f) => f.value),
    m.refundSummary,
  ].filter(isPlaceholder).length;

  return [
    {
      label: "Eğitmen bilgisi",
      done: ![founder.name, founder.role, ...founder.bio].some(isPlaceholder),
      fix: "src/content/landing.ts içindeki founder alanını doldur. Boşken bölüm sitede görünmez.",
      required: true,
    },
    {
      label: "Unvan ve iletişim e-postası",
      done: ![SITE.company, SITE.contactEmail].some(isPlaceholder),
      fix: "src/content/site.ts dosyasını doldur.",
      required: true,
    },
    {
      label: "Yasal metinler",
      done: legalDrafts.length === 0,
      fix: `Hukuki onay bekliyor: ${legalDrafts.map((d) => d.title).join(", ")} (src/content/legal.ts).`,
      required: true,
    },
    {
      label: "Kurs dersleri",
      done: lessons.length > 0 && emptyLessons.length === 0,
      fix:
        lessons.length === 0 ? "Yayında ders yok." : `${emptyLessons.length} dersin içeriği boş.`,
      required: true,
      href: "/admin/kurslar",
    },
    {
      label: "Mentorluk programı ve fiyatı",
      done: program !== null,
      fix: "Programın fiyatını gir ve durumunu Yayında yap.",
      required: true,
      href: "/admin/program",
    },
    {
      label: "Mentorluk kapsamı",
      done: mentorshipGaps === 0,
      fix: `${mentorshipGaps} madde eksik (görüşme sıklığı, süre, iade özeti vb.): src/content/mentorship.ts.`,
      required: true,
    },
    {
      label: "Ödeme sağlayıcısı",
      done: Boolean(
        env.IYZICO_API_KEY &&
        env.IYZICO_SECRET_KEY &&
        env.IYZICO_BASE_URL &&
        !env.IYZICO_BASE_URL.includes("sandbox"),
      ),
      fix: "iyzico canlı anahtarlarını ve IYZICO_BASE_URL adresini tanımla.",
      required: true,
    },
    {
      label: "E-posta gönderimi",
      done: Boolean(env.RESEND_API_KEY) && !env.EMAIL_FROM.includes("resend.dev"),
      fix: "RESEND_API_KEY tanımla ve EMAIL_FROM için kendi alan adını doğrula.",
      required: true,
    },
    {
      label: "Zamanlanmış işler",
      done: Boolean(env.CRON_SECRET),
      fix: "CRON_SECRET tanımla; yoksa hatırlatma e-postaları gitmez.",
      required: true,
    },
    {
      label: "Görüşme takvimi",
      done: Boolean(env.BOOKING_URL),
      fix: "BOOKING_URL tanımlanmazsa ilk görüşmeyi e-postayla planlaman gerekir.",
      required: false,
    },
    {
      label: "Hata izleme",
      done: Boolean(env.SENTRY_DSN),
      fix: "SENTRY_DSN tanımla; ödeme ve e-posta hatalarından haberdar olursun.",
      required: false,
    },
  ];
}
