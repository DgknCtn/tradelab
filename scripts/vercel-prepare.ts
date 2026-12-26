/**
 * Vercel üretim derlemesinden önce tabloları ve başlangıç verisini hazırlar.
 * Önizleme dağıtımlarında çalışmaz: birleştirilmemiş bir dal canlı veritabanını değiştirmemeli.
 */
import { execFileSync } from "node:child_process";

if (process.env.VERCEL_ENV === "production") {
  execFileSync("npx", ["drizzle-kit", "migrate"], { stdio: "inherit" });
  execFileSync("npx", ["tsx", "scripts/seed.ts"], { stdio: "inherit" });
} else {
  console.log("Üretim dağıtımı değil: migration ve seed atlandı.");
}
