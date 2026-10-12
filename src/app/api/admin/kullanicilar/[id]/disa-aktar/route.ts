import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/server/auth/guards";
import { db, schema } from "@/server/db";
import { exportUserData } from "@/server/admin/privacy";

/** KVKK veri dışa aktarma (JSON indirme). Yalnız admin. */
export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/admin/kullanicilar/[id]/disa-aktar">,
) {
  const admin = await getCurrentUser();
  if (admin?.role !== "admin") return new NextResponse(null, { status: 403 });

  const { id } = await ctx.params;
  const data = await exportUserData(id);
  if (!data) return new NextResponse(null, { status: 404 });

  await db.insert(schema.dataRequests).values({
    userId: id,
    type: "export",
    status: "completed",
    note: `admin:${admin.id}`,
    completedAt: new Date(),
  });

  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="tradelab-veri-${id}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
