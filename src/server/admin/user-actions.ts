"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/server/auth/guards";
import { db, schema } from "@/server/db";
import { refundOrder } from "@/server/payments/service";
import { clientIp } from "@/server/request-context";
import type { AdminFormState } from "./content-actions";
import { anonymizeUser } from "./privacy";

export async function refundOrderAction(
  orderId: string,
  _prev: AdminFormState,
  fd: FormData,
): Promise<AdminFormState> {
  const admin = await requireAdmin();
  if (fd.get("confirm") !== "IADE") {
    return { status: "error", message: "Onaylamak için kutuya IADE yaz." };
  }
  const result = await refundOrder(orderId, { actorUserId: admin.id, ip: await clientIp() });
  if (!result.ok) return { status: "error", message: `İade yapılamadı: ${result.error}` };
  refresh();
  return { status: "ok", message: "İade tamamlandı, erişim kapatıldı." };
}

export async function anonymizeUserAction(
  userId: string,
  _prev: AdminFormState,
  fd: FormData,
): Promise<AdminFormState> {
  const admin = await requireAdmin();
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, userId),
    columns: { email: true },
  });
  if (!user || fd.get("confirm") !== user.email) {
    return { status: "error", message: "Onaylamak için kullanıcının e-posta adresini aynen yaz." };
  }
  const result = await anonymizeUser(userId, admin.id);
  if (!result.ok) return { status: "error", message: result.error };
  redirect(`/admin/kullanicilar/${userId}`);
}
