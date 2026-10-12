"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const readNext = () => new URLSearchParams(window.location.search).get("sonra") ?? "";

/**
 * Adresteki ?sonra= değerini forma taşır (giriş/kayıt sonrası dönülecek sayfa).
 * Sunucu değeri ayrıca doğrular (safeNextPath); burada yalnız aktarılır.
 * Statik sayfaları dinamik yapmamak için arama parametresi istemcide okunur.
 */
export function NextPathField() {
  const value = useSyncExternalStore(noopSubscribe, readNext, () => "");
  return <input type="hidden" name="sonra" value={value} />;
}
