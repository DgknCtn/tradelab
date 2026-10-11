import { describe, expect, it } from "vitest";
import { ANALYTICS_EVENTS, isAnalyticsEventName } from "./events";

describe("analitik olay adları", () => {
  it("tekrarsızdır ve snake_case standardına uyar", () => {
    expect(new Set(ANALYTICS_EVENTS).size).toBe(ANALYTICS_EVENTS.length);
    for (const name of ANALYTICS_EVENTS) expect(name).toMatch(/^[a-z]+(_[a-z]+)*$/);
  });

  it("bilinmeyen olay adlarını reddeder", () => {
    expect(isAnalyticsEventName("payment_succeeded")).toBe(true);
    expect(isAnalyticsEventName("random_click")).toBe(false);
  });
});
