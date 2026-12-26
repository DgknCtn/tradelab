# TradeLab

Instagram → ücretsiz mini kurs → birebir mentorluk hunisi için Türkçe, mobil öncelikli web platformu.
Ürün stratejisi ve kapsam: [`claude.md`](./claude.md) · Uygulama planı ve durum: [`docs/PLAN.md`](./docs/PLAN.md).

## Teknoloji

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 + shadcn/ui (Radix) ·
PostgreSQL (Supabase) + Drizzle ORM · Auth.js · Sentry · Vitest · Vercel

## Kurulum

Gereksinim: Node.js **20.18.1+** (önerilen: 22 LTS).

```bash
npm install
cp .env.example .env   # DATABASE_URL, DIRECT_URL ve ADMIN_EMAIL değerlerini doldurun
npm run db:migrate     # şemayı veritabanına uygular
npm run db:seed        # örnek kurs, mentorluk programı ve admin kullanıcı
npm run dev            # http://localhost:3000
```

## Komutlar

| Komut                 | Açıklama                                                   |
| --------------------- | ---------------------------------------------------------- |
| `npm run dev`         | Geliştirme sunucusu                                        |
| `npm run build`       | Production build                                           |
| `npm run typecheck`   | Route tiplerini üretir ve TypeScript kontrolü              |
| `npm run lint`        | ESLint                                                     |
| `npm run format`      | Prettier ile biçimlendirme                                 |
| `npm test`            | Vitest birim testleri                                      |
| `npm run db:generate` | Şema değişikliğinden yeni migration üretir                 |
| `npm run db:migrate`  | Bekleyen migration'ları uygular                            |
| `npm run db:studio`   | Drizzle Studio (veritabanı arayüzü)                        |
| `npm run db:seed`     | Eksik kayıtları ve boş dersleri doldurur, içeriğe dokunmaz |

## Yapı

```
src/
  app/                 Next.js route'ları
  components/ui/       shadcn bileşenleri
  lib/                 ortak yardımcılar
  server/
    db/                Drizzle şeması ve bağlantı
    analytics/         olay adı standardı (claude.md 9.3)
  env.ts               ortam değişkeni doğrulaması (zod)
  instrumentation*.ts  Sentry (DSN yoksa devre dışı)
drizzle/               SQL migration'ları
scripts/seed.ts        başlangıç verisi (ders taslakları: seed-content.ts)
```

## Veri modeli notları

- Tutarlar **kuruş** cinsinden integer tutulur (`price`, `amount`).
- `consents` append-only'dir; izin geri çekme yeni bir satırdır.
- `orders.idempotency_key`, `payments.provider_reference`, `enrollments.order_id` ve
  `webhook_events (provider, external_id)` tekrar eden sipariş/ödeme bildirimlerine karşı unique'tir.
- Kart verisi hiçbir tabloda saklanmaz.
- **Supabase:** tüm tablolarda RLS açık ve policy yok; Supabase Data API (anon key) hiçbir satıra
  erişemez. Uygulama sunucudan bağlanır. Yeni tablolara `.enableRLS()` eklenmelidir.
- Uygulama transaction pooler'ı (`DATABASE_URL`, port 6543), migration ve seed session pooler'ı
  (`DIRECT_URL`, port 5432) kullanır.
- Sentry'ye kişisel veri gönderilmez (`src/lib/sentry-options.ts`).

## Yol haritası

M0 iskelet ✅ → M1 landing + kayıt → M2 mini kurs → M3 checkout + ödeme → M4 e-posta otomasyonu →
M5 yönetim paneli → M6 QA ve beta.
