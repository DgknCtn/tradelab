/**
 * Geliştirme verisi: ücretsiz mini kurs (6 ders), bir mentorluk programı, admin kullanıcı.
 * İçerikler placeholder'dır (claude.md 4.3); gerçek müfredat yönetim panelinden girilecek.
 * Tekrar çalıştırılabilir: mevcut kayıtları slug/e-posta üzerinden günceller.
 *
 * Kullanım: npm run db:seed
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { parseServerEnv } from "../src/env";
import { courses, lessons, mentorshipPrograms, users } from "../src/server/db/schema";

const MINI_COURSE_LESSONS = [
  { slug: "sistematik-yaklasim", title: "Trading'e sistematik yaklaşım: temel çerçeve" },
  { slug: "strateji-tanimlama", title: "Strateji nasıl tanımlanır ve değerlendirilir?" },
  { slug: "risk-yonetimi", title: "Risk yönetimi ve işlem planı" },
  { slug: "islem-gunlugu", title: "İşlem günlüğü ve sonuçların değerlendirilmesi" },
  { slug: "strateji-testi", title: "Bir stratejinin nasıl test edilmesi gerektiğine giriş" },
  { slug: "yol-haritasi", title: "Kişisel öğrenme yol haritası ve sonraki adımlar" },
];

async function main() {
  const env = parseServerEnv(process.env);
  const pool = new Pool({ connectionString: env.DIRECT_URL ?? env.DATABASE_URL });
  const db = drizzle(pool);

  try {
    await db.transaction(async (tx) => {
      const [course] = await tx
        .insert(courses)
        .values({
          slug: "trading-temelleri",
          title: "Ücretsiz Mini Kurs: Sistematik Trading'e Giriş",
          description: "[PLACEHOLDER] Kurs açıklaması kurucunun metodolojisine göre yazılacak.",
          status: "published",
          isFree: true,
          publishedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: courses.slug,
          set: { title: "Ücretsiz Mini Kurs: Sistematik Trading'e Giriş" },
        })
        .returning({ id: courses.id });

      for (const [i, lesson] of MINI_COURSE_LESSONS.entries()) {
        await tx
          .insert(lessons)
          .values({
            courseId: course.id,
            slug: lesson.slug,
            title: lesson.title,
            summary: "[PLACEHOLDER] Ders özeti.",
            body: "[PLACEHOLDER] Ders içeriği.",
            position: i + 1,
            status: "published",
          })
          .onConflictDoUpdate({
            target: [lessons.courseId, lessons.slug],
            set: { title: lesson.title, position: i + 1 },
          });
      }

      await tx
        .insert(mentorshipPrograms)
        .values({
          slug: "birebir-mentorluk",
          title: "Birebir Mentorluk Programı",
          description: "[PLACEHOLDER] Program kapsamı, süresi ve koşulları netleştirilecek.",
          price: 0, // [PLACEHOLDER] fiyat kararı bekleniyor (claude.md 12.6)
          currency: "TRY",
          durationWeeks: 8,
          status: "draft",
        })
        .onConflictDoNothing({ target: mentorshipPrograms.slug });

      if (env.ADMIN_EMAIL) {
        await tx
          .insert(users)
          .values({ email: env.ADMIN_EMAIL.toLowerCase(), role: "admin" })
          .onConflictDoUpdate({ target: users.email, set: { role: "admin" } });
      }
    });

    console.log("Seed tamamlandı.");
    if (!env.ADMIN_EMAIL)
      console.log("Not: ADMIN_EMAIL tanımlı değil, admin kullanıcı oluşturulmadı.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
