"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { and, asc, eq, gt, lt, max, desc, sql } from "drizzle-orm";
import { z } from "zod";
import { normalizeVideoReference, parseTryAmount, slugify, SLUG_PATTERN } from "@/lib/admin/format";
import { requireAdmin } from "@/server/auth/guards";
import { COURSES_TAG, courseTag } from "@/server/course/queries";
import { db, schema } from "@/server/db";
import { PROGRAMS_TAG } from "@/server/mentorship/queries";

export type AdminFormState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
};

const contentStatus = z.enum(["draft", "published", "archived"]);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

function errors(issues: { path: PropertyKey[]; message: string }[]): AdminFormState {
  const fieldErrors: Record<string, string> = {};
  for (const i of issues) fieldErrors[String(i.path[0])] ??= i.message;
  return { status: "error", message: "Lütfen işaretli alanları kontrol et.", fieldErrors };
}

const field = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
};

/** Postgres 23505; drizzle asıl hatayı `cause` içinde sarmalar. */
function isUniqueViolation(error: unknown): boolean {
  const code = (e: unknown) => (e as { code?: unknown } | null | undefined)?.code;
  return code(error) === "23505" || code((error as Error | undefined)?.cause) === "23505";
}

const slugField = z
  .string()
  .trim()
  .regex(SLUG_PATTERN, { error: "Yalnız küçük harf, rakam ve tire (ör. risk-yonetimi)." })
  .max(80);

/** Ders içeriği değişince kurs sayfaları ve e-postalardaki "sıradaki ders" anında güncellenir. */
function invalidateCourse(...slugs: string[]) {
  for (const s of new Set(slugs)) updateTag(courseTag(s));
  updateTag(COURSES_TAG);
}

// ---------------------------------------------------------------------------
// Kurs
// ---------------------------------------------------------------------------

const courseSchema = z.object({
  title: z.string().trim().min(3, { error: "Başlık en az 3 karakter olmalı." }).max(150),
  slug: slugField,
  description: optionalText(2000),
  status: contentStatus,
});

export async function updateCourse(
  courseId: string,
  _prev: AdminFormState,
  fd: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = courseSchema.safeParse({
    title: field(fd, "title"),
    slug: field(fd, "slug") || slugify(field(fd, "title")),
    description: field(fd, "description"),
    status: field(fd, "status"),
  });
  if (!parsed.success) return errors(parsed.error.issues);

  const current = await db.query.courses.findFirst({ where: eq(schema.courses.id, courseId) });
  if (!current) return { status: "error", message: "Kurs bulunamadı." };

  try {
    await db
      .update(schema.courses)
      .set({
        ...parsed.data,
        version: sql`${schema.courses.version} + 1`,
        publishedAt:
          parsed.data.status === "published"
            ? (current.publishedAt ?? new Date())
            : current.publishedAt,
      })
      .where(eq(schema.courses.id, courseId));
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    return { status: "error", fieldErrors: { slug: "Bu adres başka bir kursta kullanılıyor." } };
  }
  invalidateCourse(current.slug, parsed.data.slug);
  refresh();
  return { status: "ok", message: "Kurs kaydedildi." };
}

// ---------------------------------------------------------------------------
// Ders
// ---------------------------------------------------------------------------

const lessonSchema = z.object({
  title: z.string().trim().min(3, { error: "Başlık en az 3 karakter olmalı." }).max(150),
  slug: slugField,
  summary: optionalText(500),
  body: optionalText(50_000),
  contentReference: optionalText(200).refine(
    (v) => v === null || /^youtube:[\w-]{11}$/.test(v) || /^bunny:[0-9a-f-]{36}$/i.test(v),
    {
      error:
        "YouTube bağlantısı (youtube.com/watch?v=… veya youtu.be/…) ya da bunny:<video guid> gir.",
    },
  ),
  durationMinutes: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .refine((v) => v === null || (Number.isInteger(v) && v > 0 && v < 600), {
      error: "Dakika olarak tam sayı gir.",
    }),
  status: contentStatus,
});

export async function saveLesson(
  courseId: string,
  lessonId: string | null,
  _prev: AdminFormState,
  fd: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = lessonSchema.safeParse({
    title: field(fd, "title"),
    slug: field(fd, "slug") || slugify(field(fd, "title")),
    summary: field(fd, "summary"),
    body: field(fd, "body"),
    contentReference: normalizeVideoReference(field(fd, "contentReference")),
    durationMinutes: field(fd, "durationMinutes"),
    status: field(fd, "status"),
  });
  if (!parsed.success) return errors(parsed.error.issues);

  const course = await db.query.courses.findFirst({
    where: eq(schema.courses.id, courseId),
    columns: { slug: true },
  });
  if (!course) return { status: "error", message: "Kurs bulunamadı." };

  const { durationMinutes, ...rest } = parsed.data;
  const values = { ...rest, durationSeconds: durationMinutes ? durationMinutes * 60 : null };

  try {
    if (lessonId) {
      await db
        .update(schema.lessons)
        .set(values)
        .where(and(eq(schema.lessons.id, lessonId), eq(schema.lessons.courseId, courseId)));
    } else {
      const [{ last }] = await db
        .select({ last: max(schema.lessons.position) })
        .from(schema.lessons)
        .where(eq(schema.lessons.courseId, courseId));
      await db.insert(schema.lessons).values({ ...values, courseId, position: (last ?? 0) + 1 });
    }
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    return { status: "error", fieldErrors: { slug: "Bu adres bu kursta başka bir derste var." } };
  }

  invalidateCourse(course.slug);
  // Yeni ders eklenince listeye dön (aynı formun tekrar gönderilmesini önler).
  if (!lessonId) redirect("/admin/kurslar");
  refresh();
  return { status: "ok", message: "Ders kaydedildi." };
}

/** Dersi bir üst/alt sıradaki dersle yer değiştirir. */
export async function moveLesson(lessonId: string, direction: "up" | "down") {
  await requireAdmin();
  const lesson = await db.query.lessons.findFirst({ where: eq(schema.lessons.id, lessonId) });
  if (!lesson) return;
  const neighbour = await db.query.lessons.findFirst({
    where: and(
      eq(schema.lessons.courseId, lesson.courseId),
      direction === "up"
        ? lt(schema.lessons.position, lesson.position)
        : gt(schema.lessons.position, lesson.position),
    ),
    orderBy: direction === "up" ? desc(schema.lessons.position) : asc(schema.lessons.position),
  });
  if (!neighbour) return;

  await db.transaction(async (tx) => {
    await tx
      .update(schema.lessons)
      .set({ position: neighbour.position })
      .where(eq(schema.lessons.id, lesson.id));
    await tx
      .update(schema.lessons)
      .set({ position: lesson.position })
      .where(eq(schema.lessons.id, neighbour.id));
  });

  const course = await db.query.courses.findFirst({
    where: eq(schema.courses.id, lesson.courseId),
    columns: { slug: true },
  });
  if (course) invalidateCourse(course.slug);
  refresh();
}

// ---------------------------------------------------------------------------
// Mentorluk programı
// ---------------------------------------------------------------------------

const programSchema = z
  .object({
    title: z.string().trim().min(3, { error: "Başlık en az 3 karakter olmalı." }).max(150),
    description: optionalText(2000),
    price: z
      .string()
      .transform((v) => parseTryAmount(v))
      .refine((v) => v !== null, { error: "Geçerli bir tutar yaz (ör. 7.500 veya 7500,50)." }),
    durationWeeks: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : Number(v)))
      .refine((v) => v === null || (Number.isInteger(v) && v > 0 && v <= 104), {
        error: "Hafta sayısını tam sayı olarak gir.",
      }),
    status: contentStatus,
  })
  .refine((v) => v.status !== "published" || (v.price ?? 0) > 0, {
    path: ["price"],
    error: "Yayındaki programın fiyatı 0'dan büyük olmalı.",
  });

export async function updateProgram(
  programId: string,
  _prev: AdminFormState,
  fd: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = programSchema.safeParse({
    title: field(fd, "title"),
    description: field(fd, "description"),
    price: field(fd, "price"),
    durationWeeks: field(fd, "durationWeeks"),
    status: field(fd, "status"),
  });
  if (!parsed.success) return errors(parsed.error.issues);

  // Fiyat değişikliği mevcut siparişleri etkilemez: sipariş tutarı sipariş anında kopyalanır.
  await db
    .update(schema.mentorshipPrograms)
    .set({ ...parsed.data, price: parsed.data.price! })
    .where(eq(schema.mentorshipPrograms.id, programId));
  updateTag(PROGRAMS_TAG);
  refresh();
  return { status: "ok", message: "Program kaydedildi." };
}
