/** İstemciden izin verilen analitik olaylar (bkz. /api/events). Hata sessizce yutulur. */
export type ClientEventName = "landing_page_view" | "lead_form_started" | "mentorship_page_viewed";

export function sendClientEvent(name: ClientEventName) {
  try {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, path: window.location.pathname }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // analitik hatası kullanıcı deneyimini etkilemez
  }
}
