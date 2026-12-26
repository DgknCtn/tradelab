"use server";

import { refresh } from "next/cache";
import { and, eq } from "drizzle-orm";
import {
  communicationSchema,
  DELETE_CONFIRMATION,
  isDeleteConfirmed,
  profileFormSchema,
} from "@/lib/validation/account";
import { formDataToObject } from "@/lib/validation/lead";
import { signOut } from "@/server/auth";
import { getCurrentUser, requireUser } from "@/server/auth/guards";
import { grantCommunication, withdrawCommunication } from "@/server/consent/withdraw";
import { db, schema } from "@/server/db";

export type AccountFormState = { status: "idle" | "ok" | "error"; message?: string };

const SOURCE = "account_settings";

/** Kimlik her zaman oturumdan gelir; hiçbir işlem kullanıcı ID'sini parametre olarak almaz. */

export async function updateProfile(
  _prev: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const user = await requireUser("/hesabim");
  const parsed = profileFormSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { status: "error", message: "Bilgileri kontrol edip tekrar dene." };

  const profile = {
    marketInterest: parsed.data.marketInterest ?? null,
    experienceLevel: parsed.data.experienceLevel ?? null,
  };
  await db.transaction(async (tx) => {
    await tx
      .update(schema.users)
      .set({ name: parsed.data.name || null })
      .where(eq(schema.users.id, user.id));
    await tx
      .insert(schema.leadProfiles)
      .values({ userId: user.id, ...profile })
      .onConflictDoUpdate({ target: schema.leadProfiles.userId, set: profile });
  });
  refresh();
  return { status: "ok", message: "Bilgilerin kaydedildi." };
}

export async function setCommunication(input: {
  scope: string;
  enabled: boolean;
}): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  const parsed = communicationSchema.safeParse(input);
  if (!user || !parsed.success) return { ok: false };
  const { scope, enabled } = parsed.data;
  if (enabled) await grantCommunication(user.id, scope, SOURCE);
  else await withdrawCommunication(user.id, scope, SOURCE);
  refresh();
  return { ok: true };
}

/** KVKK m.11 silme talebi: kayıt açar, admin panelinden sonuçlandırılır. Tekrar gönderim no-op. */
export async function requestDeletion(
  _prev: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const user = await requireUser("/hesabim");
  if (!isDeleteConfirmed(formData.get("confirm"))) {
    return { status: "error", message: `Onaylamak için kutuya ${DELETE_CONFIRMATION} yaz.` };
  }
  await db.transaction(async (tx) => {
    // Kullanıcı satırı kilidi: eşzamanlı iki gönderim iki talep açmasın.
    await tx
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.id, user.id))
      .for("update");
    const [pending] = await tx
      .select({ id: schema.dataRequests.id })
      .from(schema.dataRequests)
      .where(
        and(
          eq(schema.dataRequests.userId, user.id),
          eq(schema.dataRequests.type, "delete"),
          eq(schema.dataRequests.status, "pending"),
        ),
      )
      .limit(1);
    if (!pending) {
      await tx
        .insert(schema.dataRequests)
        .values({ userId: user.id, type: "delete", note: SOURCE });
    }
  });
  refresh();
  return { status: "ok", message: "Talebin alındı." };
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
