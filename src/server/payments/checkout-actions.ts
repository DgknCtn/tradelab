"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { serverEnv } from "@/env";
import { checkoutFormSchema } from "@/lib/validation/checkout";
import { formDataToObject } from "@/lib/validation/lead";
import { track } from "@/server/analytics/track";
import { getCurrentUser } from "@/server/auth/guards";
import { POLICY_VERSIONS } from "@/server/consent/policies";
import { db, schema } from "@/server/db";
import { enqueueMentorshipFollowup } from "@/server/email/jobs";
import { advanceLeadStage } from "@/server/leads/stage";
import { getPublishedProgram } from "@/server/mentorship/queries";
import { consumeRateLimit } from "@/server/rate-limit";
import { clientIp } from "@/server/request-context";
import { getPaymentProvider } from "./index";

export type CheckoutState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

const CHECKOUT_LIMIT = { limit: 10, windowSeconds: 15 * 60 };

export async function startCheckout(
  programSlug: string,
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const values = formDataToObject(formData);
  const fail = (message: string, fieldErrors?: CheckoutState["fieldErrors"]): CheckoutState => ({
    status: "error",
    message,
    fieldErrors,
    values,
  });

  const user = await getCurrentUser();
  if (!user) redirect(`/giris?sonra=/checkout/${encodeURIComponent(programSlug)}`);

  const parsed = checkoutFormSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return fail("Lütfen işaretli alanları kontrol et.", fieldErrors);
  }
  const input = parsed.data;

  const program = await getPublishedProgram(programSlug);
  if (!program) return fail("Bu program şu an satışta değil.");

  if (!(await consumeRateLimit(`checkout:${user.id}`, CHECKOUT_LIMIT))) {
    return fail("Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar dene.");
  }

  const active = await db.query.enrollments.findFirst({
    where: and(
      eq(schema.enrollments.userId, user.id),
      eq(schema.enrollments.programId, program.id),
      inArray(schema.enrollments.enrollmentStatus, ["active", "onboarded"]),
    ),
    columns: { id: true },
  });
  if (active) return fail("Bu programa zaten kayıtlısın. Ayrıntılar e-postanda.");

  // Idempotency: aynı form gönderimi (çift tıklama, yeniden deneme) tek sipariş üretir.
  const [created] = await db
    .insert(schema.orders)
    .values({
      userId: user.id,
      programId: program.id,
      amount: program.price,
      currency: program.currency,
      idempotencyKey: input.idempotencyKey,
      billing: {
        firstName: input.firstName,
        lastName: input.lastName,
        city: input.city,
        address: input.address,
        ...(input.phone ? { phone: input.phone } : {}),
      },
    })
    .onConflictDoNothing({ target: schema.orders.idempotencyKey })
    .returning({ id: schema.orders.id });

  if (!created) {
    const existing = await db
      .select({ userId: schema.orders.userId, redirectUrl: schema.payments.redirectUrl })
      .from(schema.orders)
      .leftJoin(schema.payments, eq(schema.payments.orderId, schema.orders.id))
      .where(eq(schema.orders.idempotencyKey, input.idempotencyKey))
      .limit(1);
    const row = existing[0];
    if (row?.userId === user.id && row.redirectUrl) redirect(row.redirectUrl);
    return fail("Ödeme sayfası hazırlanıyor. Birkaç saniye sonra tekrar dene.");
  }

  await db.insert(schema.consents).values({
    userId: user.id,
    consentType: "distance_sales",
    status: "granted",
    source: `checkout:${created.id}`,
    policyVersion: POLICY_VERSIONS.distance_sales,
  });
  await advanceLeadStage(user.id, "checkout_started");
  await enqueueMentorshipFollowup(user.id);
  await track({
    name: "checkout_started",
    userId: user.id,
    properties: { order_id: created.id, program_id: program.id, amount: program.price },
  });

  const provider = getPaymentProvider();
  let redirectUrl: string;
  try {
    const session = await provider.initialize({
      orderId: created.id,
      amount: program.price,
      currency: program.currency,
      item: { id: program.id, name: program.title },
      buyer: {
        id: user.id,
        email: user.email,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
        city: input.city,
        address: input.address,
        ip: await clientIp(),
      },
      callbackUrl: `${serverEnv().NEXT_PUBLIC_APP_URL}/api/payments/callback`,
    });
    await db.insert(schema.payments).values({
      orderId: created.id,
      provider: provider.id,
      providerReference: session.token,
      redirectUrl: session.redirectUrl,
    });
    redirectUrl = session.redirectUrl;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[checkout] ödeme başlatılamadı", error);
    await db
      .update(schema.orders)
      .set({ orderStatus: "cancelled" })
      .where(eq(schema.orders.id, created.id));
    return {
      ...fail("Ödeme sayfası şu an açılamadı. Lütfen biraz sonra tekrar dene."),
      // Yeni deneme yeni sipariş açmalı; eski anahtar iptal edilen siparişe ait.
      values: { ...values, idempotencyKey: crypto.randomUUID() },
    };
  }

  redirect(redirectUrl);
}
