/**
 * Geliştirme verisi: ücretsiz mini kurs (6 ders), bir mentorluk programı, admin kullanıcı.
 * Ders metinleri genel ilkelerden oluşan bir başlangıç taslağıdır (seed-content.ts); kurucu
 * kendi müfredatını yönetim panelinden girer.
 * Tekrar çalıştırılabilir: eksik kayıtları ekler, panelden düzenlenmiş içeriğe dokunmaz.
 *
 * Kullanım: npm run db:seed
 */
import "dotenv/config";
import { sql, type AnyColumn } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { parseServerEnv } from "../src/env";
import { courses, lessons, mentorshipPrograms, users } from "../src/server/db/schema";
import { COURSE, LESSONS } from "./seed-content";

/** Mevcut değer boş ya da "[PLACEHOLDER]" ise yenisiyle değiştirir, değilse korur. */
const fillPlaceholder = (column: AnyColumn, value: string) =>
  sql`case when ${column} is null or ${column} like '[PLACEHOLDER]%' then ${value} else ${column} end`;

async function main() {
  const env = parseServerEnv(process.env);
  const pool = new Pool({ connectionString: env.DIRECT_URL ?? env.DATABASE_URL });
  const db = drizzle(pool);

  try {
    await db.transaction(async (tx) => {
      const [course] = await tx
        .insert(courses)
        .values({
          ...COURSE,
          status: "published",
          isFree: true,
          publishedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: courses.slug,
          // Panelden girilmiş metnin üzerine yazılmaz; yalnız eski yer tutucu doldurulur.
          set: { description: fillPlaceholder(courses.description, COURSE.description) },
        })
        .returning({ id: courses.id });

      for (const [i, lesson] of LESSONS.entries()) {
        await tx
          .insert(lessons)
          .values({
            courseId: course.id,
            ...lesson,
            position: i + 1,
            status: "published",
          })
          .onConflictDoUpdate({
            target: [lessons.courseId, lessons.slug],
            set: {
              summary: fillPlaceholder(lessons.summary, lesson.summary),
              body: fillPlaceholder(lessons.body, lesson.body),
            },
          });
      }

      await tx
        .insert(mentorshipPrograms)
        .values({
          slug: "birebir-mentorluk",
          title: "Birebir Mentorluk Programı",
          description: null, // satış sayfasında isteğe bağlı kısa açıklama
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
