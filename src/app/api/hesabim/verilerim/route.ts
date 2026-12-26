import { NextResponse } from "next/server";
import { exportUserData } from "@/server/admin/privacy";
import { getCurrentUser } from "@/server/auth/guards";
import { db, schema } from "@/server/db";
import { consumeRateLimit } from "@/server/rate-limit";

/** KVKK m.11: kullanıcının kendi verisini indirmesi. Kimlik yalnız oturumdan alınır. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new NextResponse(null, { status: 401 });
  if (!(await consumeRateLimit(`export:${user.id}`, { limit: 5, windowSeconds: 60 * 60 }))) {
    return new NextResponse("Çok fazla istek. Lütfen daha sonra tekrar dene.", { status: 429 });
  }
  const data = await exportUserData(user.id);
  if (!data) return new NextResponse(null, { status: 404 });

  await db.insert(schema.dataRequests).values({
    userId: user.id,
    type: "export",
    status: "completed",
    note: "account_settings",
    completedAt: new Date(),
  });
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="tradelab-verilerim.json"',
      "Cache-Control": "no-store",
    },
  });
}
