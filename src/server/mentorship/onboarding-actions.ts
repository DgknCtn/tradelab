"use server";

import { redirect } from "next/navigation";
import { and, desc, eq, inArray } from "drizzle-orm";
import { onboardingFromFormData, onboardingSchema } from "@/lib/validation/onboarding";
import { requireUser } from "@/server/auth/guards";
import { db, schema } from "@/server/db";
import { advanceLeadStage } from "@/server/leads/stage";

export type OnboardingState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
  /** React 19 form sıfırlamasına karşı girilen değerler geri verilir. */
  values?: ReturnType<typeof onboardingFromFormData>;
};

export async function submitOnboarding(
  _prev: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const user = await requireUser("/mentorluk/baslangic");
  const enrollment = await db.query.enrollments.findFirst({
    where: and(
      eq(schema.enrollments.userId, user.id),
      inArray(schema.enrollments.enrollmentStatus, ["active", "onboarded"]),
    ),
    orderBy: desc(schema.enrollments.createdAt),
    columns: { id: true },
  });
  if (!enrollment) return { status: "error", message: "Aktif bir mentorluk kaydın bulunamadı." };

  const values = onboardingFromFormData(formData);
  const parsed = onboardingSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return {
      status: "error",
      message: "Lütfen işaretli alanları kontrol et.",
      fieldErrors,
      values,
    };
  }

  // Kullanıcı yalnız kendi kaydını güncelleyebilir (userId koşulu).
  await db
    .update(schema.enrollments)
    .set({
      enrollmentStatus: "onboarded",
      onboardingData: { ...parsed.data, submittedAt: new Date().toISOString() },
    })
    .where(and(eq(schema.enrollments.id, enrollment.id), eq(schema.enrollments.userId, user.id)));
  await advanceLeadStage(user.id, "onboarded");

  redirect("/mentorluk/baslangic");
}
