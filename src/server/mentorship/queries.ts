import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, eq, gt } from "drizzle-orm";
import { db, schema } from "@/server/db";

export type PublicProgram = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  price: number;
  currency: string;
  durationWeeks: number | null;
};

export const PROGRAMS_TAG = "programs";

const columns = {
  id: true,
  slug: true,
  title: true,
  description: true,
  price: true,
  currency: true,
  durationWeeks: true,
} as const;

/**
 * Satışta olan program: yayında ve fiyatı tanımlı. Kullanıcıdan bağımsız, önbellekli.
 * Çağıran bileşen istek zamanında çalışmalı (CI derlemesinde veritabanı yok).
 */
export async function getPublishedProgram(slug?: string): Promise<PublicProgram | null> {
  "use cache";
  cacheTag(PROGRAMS_TAG);
  cacheLife("minutes");

  const program = await db.query.mentorshipPrograms.findFirst({
    where: and(
      eq(schema.mentorshipPrograms.status, "published"),
      gt(schema.mentorshipPrograms.price, 0),
      slug ? eq(schema.mentorshipPrograms.slug, slug) : undefined,
    ),
    orderBy: asc(schema.mentorshipPrograms.createdAt),
    columns,
  });
  return program ?? null;
}

export function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    maximumFractionDigits: amount % 100 === 0 ? 0 : 2,
  }).format(amount / 100);
}
