import { describe, expect, it } from "vitest";
import { decideEmail, type RecipientState } from "./rules";
import { unsubscribeUrl, verifyUnsubscribe } from "./unsubscribe";

const base: RecipientState = {
  accountActive: true,
  emailVerified: true,
  marketingConsent: false,
  remindersEnabled: true,
  courseStarted: false,
  courseCompleted: false,
  isCustomer: false,
};

describe("decideEmail", () => {
  it("işlemsel e-postalar izinden bağımsız gider, pasif hesaba gitmez", () => {
    expect(decideEmail("order_confirmation", { ...base, remindersEnabled: false })).toEqual({
      send: true,
    });
    expect(decideEmail("order_confirmation", { ...base, accountActive: false }).send).toBe(false);
  });

  it("kursu bitirene hatırlatma gitmez (claude.md 5.3)", () => {
    for (const t of ["course_day1", "course_day3", "course_reminder"] as const) {
      expect(decideEmail(t, { ...base, courseStarted: true, courseCompleted: true })).toEqual({
        send: false,
        reason: "course_completed",
      });
    }
  });

  it("kursa başlamış birine 'nasıl başlarsın' e-postası gitmez ama 3. gün e-postası gider", () => {
    const started = { ...base, courseStarted: true };
    expect(decideEmail("course_day1", started).send).toBe(false);
    expect(decideEmail("course_day3", started).send).toBe(true);
  });

  it("hatırlatmaları kapatan ya da doğrulanmamış kullanıcıya hatırlatma gitmez", () => {
    expect(decideEmail("course_day3", { ...base, remindersEnabled: false }).send).toBe(false);
    expect(decideEmail("course_day3", { ...base, emailVerified: false }).send).toBe(false);
  });

  it("pazarlama e-postası yalnız açık izinle ve müşteri olmayanlara gider", () => {
    expect(decideEmail("mentorship_followup", base)).toEqual({
      send: false,
      reason: "no_marketing_consent",
    });
    expect(decideEmail("mentorship_followup", { ...base, marketingConsent: true }).send).toBe(true);
    expect(
      decideEmail("mentorship_followup", { ...base, marketingConsent: true, isCustomer: true })
        .send,
    ).toBe(false);
  });
});

describe("abonelikten çıkma bağlantısı", () => {
  const secret = "test-secret";
  it("imzalı bağlantıyı doğrular, değiştirilmiş olanı reddeder", () => {
    const url = new URL(unsubscribeUrl("https://x.app", secret, "user-1", "marketing"));
    const p = Object.fromEntries(url.searchParams);
    expect(verifyUnsubscribe(secret, p)).toEqual({ userId: "user-1", scope: "marketing" });
    expect(verifyUnsubscribe(secret, { ...p, u: "user-2" })).toBeNull();
    expect(verifyUnsubscribe(secret, { ...p, s: "reminders" })).toBeNull();
    expect(verifyUnsubscribe(secret, { ...p, s: "all" })).toBeNull();
    expect(verifyUnsubscribe("baska-secret", p)).toBeNull();
  });
});
