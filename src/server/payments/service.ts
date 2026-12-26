import "server-only";
import { createHash } from "node:crypto";
import { after } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { track } from "@/server/analytics/track";
import { dedupeKey, enqueueEmail, processDueEmails } from "@/server/email/jobs";
import { advanceLeadStage } from "@/server/leads/stage";
import { getPaymentProvider } from "./index";

export type ConfirmOutcome =
  | { kind: "ignored"; reason: string }
  | { kind: "pending"; orderId: string }
  | { kind: "processed"; orderId: string; status: "succeeded" | "failed"; changed: boolean };

/**
 * Ödeme sonucunu sunucu tarafında doğrular ve uygular. Callback (tarayıcı) ve
 * webhook (iyzico) aynı fonksiyonu çağırır; tarayıcının "başarılı" yönlendirmesi
 * tek başına kanıt sayılmaz, sonuç her zaman sağlayıcıdan sorgulanır (claude.md 4.5).
 *
 * Idempotent: aynı bildirim kaç kez gelirse gelsin tek enrollment oluşur.
 * Koruma: payments satırı yalnız izin verilen geçişlerde güncellenir. Aynı ödeme formunda
 * ilk kart reddedilip ikincisi onaylanabilir; bu yüzden "failed" → "succeeded" geçişi kabul
 * edilir (aksi hâlde ödemesi alınan kullanıcıya erişim açılmazdı). "succeeded" ve
 * "refunded" son durumdur, geri alınmaz.
 */
export async function confirmPayment(token: string, source: "callback" | "webhook") {
  const provider = getPaymentProvider();
  const result = await provider.retrieve(token);
  if (!result.reference) return { kind: "ignored", reason: "invalid_token" } as ConfirmOutcome;

  const [row] = await db
    .select({ payment: schema.payments, order: schema.orders })
    .from(schema.payments)
    .innerJoin(schema.orders, eq(schema.orders.id, schema.payments.orderId))
    .where(
      and(
        eq(schema.payments.provider, provider.id),
        eq(schema.payments.providerReference, result.reference),
      ),
    )
    .limit(1);
  if (!row) return { kind: "ignored", reason: "unknown_payment" } as ConfirmOutcome;
  const { payment, order } = row;

  if (result.orderId && result.orderId !== order.id) {
    console.error("[payments] sipariş eşleşmiyor", { reference: result.reference });
    return { kind: "ignored", reason: "order_mismatch" } as ConfirmOutcome;
  }
  if (result.status === "pending") return { kind: "pending", orderId: order.id } as ConfirmOutcome;

  let status: "succeeded" | "failed" = result.status;
  let failureReason = result.failureReason ?? null;
  // Tutar ve para birimi sipariş anındaki değerle birebir eşleşmeli.
  if (
    status === "succeeded" &&
    (result.paidAmount !== order.amount || (result.currency && result.currency !== order.currency))
  ) {
    console.error("[payments] tutar eşleşmiyor", { orderId: order.id, paid: result.paidAmount });
    status = "failed";
    failureReason = "amount_mismatch";
  }

  const payloadHash = createHash("sha256").update(JSON.stringify(result)).digest("hex");

  const changed = await db.transaction(async (tx) => {
    // Denetim kaydı: her bildirim türü bir kez kaydedilir.
    await tx
      .insert(schema.webhookEvents)
      .values({
        provider: provider.id,
        externalId: `${result.reference}:${status}:${source}`,
        payloadHash,
      })
      .onConflictDoNothing();

    const updated = await tx
      .update(schema.payments)
      .set({
        paymentStatus: status,
        confirmedAt: status === "succeeded" ? new Date() : null,
        providerPaymentId: result.providerPaymentId ?? null,
        failureReason,
      })
      .where(
        and(
          eq(schema.payments.id, payment.id),
          inArray(schema.payments.paymentStatus, payableFrom(status)),
        ),
      )
      .returning({ id: schema.payments.id });
    if (updated.length === 0) return false; // daha önce işlendi → no-op

    if (status === "failed") {
      await tx
        .update(schema.orders)
        .set({ orderStatus: "failed" })
        .where(and(eq(schema.orders.id, order.id), eq(schema.orders.orderStatus, "pending")));
      return true;
    }

    await tx
      .update(schema.orders)
      .set({ orderStatus: "paid" })
      .where(eq(schema.orders.id, order.id));
    await tx
      .insert(schema.enrollments)
      .values({ userId: order.userId, programId: order.programId, orderId: order.id })
      .onConflictDoNothing({ target: schema.enrollments.orderId });
    // Onay e-postası aynı transaction'da kuyruğa girer; aşağıda hemen gönderilir.
    await enqueueEmail(order.userId, "order_confirmation", { suffix: order.id, tx });
    return true;
  });

  if (changed) {
    const props = { order_id: order.id, program_id: order.programId, amount: order.amount, source };
    if (status === "succeeded") {
      await advanceLeadStage(order.userId, "customer");
      await track({ name: "payment_succeeded", userId: order.userId, properties: props });
      await track({ name: "enrollment_activated", userId: order.userId, properties: props });
      after(() =>
        processDueEmails({ dedupeKey: dedupeKey(order.userId, "order_confirmation", order.id) }),
      );
    } else {
      await track({
        name: "payment_failed",
        userId: order.userId,
        properties: { ...props, reason: failureReason },
      });
    }
  }

  return { kind: "processed", orderId: order.id, status, changed } as ConfirmOutcome;
}

/** Verilen sonucun uygulanabileceği mevcut ödeme durumları. */
function payableFrom(status: "succeeded" | "failed"): ("initiated" | "failed")[] {
  return status === "succeeded" ? ["initiated", "failed"] : ["initiated"];
}

/**
 * Admin tarafından tetiklenen iade. Sağlayıcı iadeyi onaylarsa
 * sipariş "refunded", erişim "revoked" olur.
 */
export async function refundOrder(orderId: string, ctx: { actorUserId: string; ip: string }) {
  const [row] = await db
    .select({ payment: schema.payments, order: schema.orders })
    .from(schema.orders)
    .innerJoin(schema.payments, eq(schema.payments.orderId, schema.orders.id))
    .where(and(eq(schema.orders.id, orderId), eq(schema.payments.paymentStatus, "succeeded")))
    .limit(1);
  if (!row || row.order.orderStatus !== "paid" || !row.payment.providerPaymentId) {
    return { ok: false as const, error: "İade edilebilir bir ödeme bulunamadı." };
  }
  const { order, payment } = row;
  const props = { order_id: order.id, amount: order.amount, actor: ctx.actorUserId };
  await track({ name: "refund_requested", userId: order.userId, properties: props });

  const result = await getPaymentProvider().refund({
    providerPaymentId: payment.providerPaymentId!,
    amount: order.amount,
    currency: order.currency,
    ip: ctx.ip,
    orderId: order.id,
  });
  if (!result.ok) return { ok: false as const, error: result.error };

  await db.transaction(async (tx) => {
    await tx
      .update(schema.payments)
      .set({ paymentStatus: "refunded" })
      .where(eq(schema.payments.id, payment.id));
    await tx
      .update(schema.orders)
      .set({ orderStatus: "refunded" })
      .where(eq(schema.orders.id, order.id));
    await tx
      .update(schema.enrollments)
      .set({ enrollmentStatus: "revoked" })
      .where(eq(schema.enrollments.orderId, order.id));
    await tx
      .update(schema.users)
      .set({ leadStage: "refunded" })
      .where(eq(schema.users.id, order.userId));
  });
  await track({ name: "refund_completed", userId: order.userId, properties: props });
  return { ok: true as const };
}
