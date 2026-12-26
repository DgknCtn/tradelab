import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/server/db";

export type RateLimitRule = { limit: number; windowSeconds: number };

export const RATE_LIMITS = {
  /** Aynı e-postaya giriş bağlantısı */
  magicLinkPerEmail: { limit: 3, windowSeconds: 15 * 60 },
  /**
   * Aynı IP'den kayıt/giriş denemesi. Mobil operatörler tek IP'yi çok sayıda aboneye
   * paylaştırır (CGNAT) ve Instagram trafiği ağırlıkla mobildir; e-posta başına sınır
   * asıl korumadır, bu sınır yalnız toplu denemeyi keser.
   */
  authPerIp: { limit: 40, windowSeconds: 15 * 60 },
  /** Aynı IP'den istemci analitik olayı */
  eventsPerIp: { limit: 120, windowSeconds: 60 },
} satisfies Record<string, RateLimitRule>;

/**
 * Sabit pencereli sayaç; tek atomik upsert. Limit aşıldıysa false döner.
 * `key` önceden özetlenmiş olmalı (bkz. hashKey).
 */
export async function consumeRateLimit(key: string, rule: RateLimitRule): Promise<boolean> {
  const result = await db.execute<{ count: number }>(sql`
    insert into rate_limits (key, count, window_start)
    values (${key}, 1, now())
    on conflict (key) do update set
      count = case when rate_limits.window_start < now() - make_interval(secs => ${rule.windowSeconds})
                   then 1 else rate_limits.count + 1 end,
      window_start = case when rate_limits.window_start < now() - make_interval(secs => ${rule.windowSeconds})
                   then now() else rate_limits.window_start end
    returning count
  `);
  return Number(result.rows[0]?.count ?? 0) <= rule.limit;
}
