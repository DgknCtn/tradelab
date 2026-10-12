import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { db, schema } from "@/server/db";
import { auth } from "./index";

export type CurrentUser = {
  id: string;
  email: string;
  name: string | null;
  role: "user" | "admin";
};

/** Oturumu okur; oturum yoksa null. Çağıran bileşen <Suspense> içinde olmalı. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  // Auth.js çerezi okumadan önce crypto kullanıyor; prerender'da bunu engellemek
  // için çağrıyı açıkça istek zamanına taşıyoruz.
  await connection();
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, id),
    columns: { id: true, email: true, name: true, role: true, accountStatus: true },
  });
  if (!user || user.accountStatus !== "active") return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/giris");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
