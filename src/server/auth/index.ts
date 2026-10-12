import "server-only";
import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { and, eq } from "drizzle-orm";
import { serverEnv } from "@/env";
import { db, schema } from "@/server/db";
import { track } from "@/server/analytics/track";
import { sendEmail } from "@/server/email/send";
import { consumeRateLimit, RATE_LIMITS } from "@/server/rate-limit";
import { clientIp, hashKey } from "@/server/request-context";
import { magicLinkEmail } from "@/server/email/templates/magic-link";

const MAGIC_LINK_MAX_AGE = 60 * 60; // 1 saat

export const { handlers, auth, signIn, signOut } = NextAuth({
  // .enableRLS() tablonun tipinden enableRLS'i çıkarıyor; adapter tipi bunu beklediği
  // için cast gerekiyor. Kolonlar adapter'ın beklediğiyle birebir aynı.
  adapter: DrizzleAdapter(db, {
    usersTable: schema.users,
    accountsTable: schema.accounts,
    sessionsTable: schema.sessions,
    verificationTokensTable: schema.verificationTokens,
  } as never),
  secret: serverEnv().AUTH_SECRET,
  trustHost: true,
  session: { strategy: "database", maxAge: 30 * 24 * 60 * 60 },
  pages: {
    signIn: "/giris",
    verifyRequest: "/giris/e-posta-gonderildi",
    error: "/giris",
  },
  providers: [
    Resend({
      apiKey: serverEnv().RESEND_API_KEY,
      from: serverEnv().EMAIL_FROM,
      maxAge: MAGIC_LINK_MAX_AGE,
      async sendVerificationRequest({ identifier, url }) {
        const email = magicLinkEmail({ url, expiresInHours: MAGIC_LINK_MAX_AGE / 3600 });
        await sendEmail({ to: identifier, ...email });
      },
    }),
  ],
  callbacks: {
    /**
     * Hesap yalnızca kayıt formuyla (izin kayıtlarıyla birlikte) oluşur.
     * Giriş sayfasından bilinmeyen bir e-posta gelirse kullanıcı oluşturulmaz.
     * Bağlantı gönderimi burada sınırlanır: hem form hem de /api/auth/signin
     * uç noktası bu callback'ten geçer.
     */
    async signIn({ user, email }) {
      if (!user.email) return false;
      const address = user.email.toLowerCase();
      const existing = await db.query.users.findFirst({
        where: eq(schema.users.email, address),
        columns: { accountStatus: true },
      });
      if (!existing) return "/giris?durum=kayit-yok";
      if (existing.accountStatus !== "active") return false;

      if (email?.verificationRequest) {
        const ipOk = await consumeRateLimit(
          `link-ip:${hashKey(await clientIp())}`,
          RATE_LIMITS.authPerIp,
        );
        const emailOk =
          ipOk &&
          (await consumeRateLimit(`link-email:${hashKey(address)}`, RATE_LIMITS.magicLinkPerEmail));
        if (!emailOk) return "/giris?durum=cok-fazla";
      }
      return true;
    },
    session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
  events: {
    // E-posta bağlantısına ilk tıklama = e-posta doğrulandı (claude.md 5.2).
    async signIn({ user }) {
      if (!user.id) return;
      const updated = await db
        .update(schema.users)
        .set({ leadStage: "email_verified" })
        .where(and(eq(schema.users.id, user.id), eq(schema.users.leadStage, "new")))
        .returning({ id: schema.users.id });
      if (updated.length > 0) await track({ name: "email_verified", userId: user.id });
    },
  },
});
