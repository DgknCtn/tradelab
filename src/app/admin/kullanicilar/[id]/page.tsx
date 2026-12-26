import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { Badge, Field, formatDateTime, Section, Table } from "@/components/admin/fields";
import {
  CONSENT_LABELS,
  EMAIL_LABELS,
  EXPERIENCE_LABELS,
  MARKET_LABELS,
  ONBOARDING_VALUE_LABELS,
  ENROLLMENT_LABELS,
  ONBOARDING_LABELS,
  ORDER_STATUS_LABELS,
  STAGE_LABELS,
} from "@/lib/admin/labels";
import { getUserDetail } from "@/server/admin/queries";
import { anonymizeUserAction, refundOrderAction } from "@/server/admin/user-actions";
import { requireAdmin } from "@/server/auth/guards";
import { formatPrice } from "@/server/mentorship/queries";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Kullanıcı" };

export default function UserDetailPage({ params }: PageProps<"/admin/kullanicilar/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UserDetail params={params} />
    </Suspense>
  );
}

function formatValue(key: string, v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  const label = (x: unknown) => ONBOARDING_VALUE_LABELS[key]?.[String(x)] ?? String(x);
  return Array.isArray(v) ? v.map(label).join(", ") : label(v);
}

async function UserDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const d = await getUserDetail(id);
  if (!d) notFound();
  const { user, profile } = d;
  const deleted = user.accountStatus === "deleted";

  // Her izin türünün geçerli durumu = en son kaydı (append-only).
  const currentConsents = new Map<string, (typeof d.consents)[number]>();
  for (const c of d.consents)
    if (!currentConsents.has(c.consentType)) currentConsents.set(c.consentType, c);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/leadler" className="text-muted-foreground hover:text-foreground text-sm">
          ← Kullanıcılar
        </Link>
        <h1 className="mt-2 text-2xl font-semibold break-all">{user.email}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge
            tone={user.leadStage === "customer" || user.leadStage === "onboarded" ? "ok" : "muted"}
          >
            {STAGE_LABELS[user.leadStage]}
          </Badge>
          <Badge tone={user.emailVerified ? "ok" : "warn"}>
            {user.emailVerified ? "E-posta doğrulandı" : "Doğrulanmadı"}
          </Badge>
          {deleted ? <Badge tone="bad">Silindi (anonim)</Badge> : null}
          {d.deletionRequestedAt ? (
            <Badge tone="warn">Silme talebi: {formatDateTime(d.deletionRequestedAt)}</Badge>
          ) : null}
          {user.role === "admin" ? <Badge>admin</Badge> : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Profil ve kaynak">
          <dl className="grid grid-cols-[9rem_1fr] gap-y-2 text-sm">
            <dt className="text-muted-foreground">Ad</dt>
            <dd>{user.name ?? "—"}</dd>
            <dt className="text-muted-foreground">Kayıt</dt>
            <dd>{formatDateTime(user.createdAt)}</dd>
            <dt className="text-muted-foreground">Piyasa</dt>
            <dd>{profile?.marketInterest ? MARKET_LABELS[profile.marketInterest] : "—"}</dd>
            <dt className="text-muted-foreground">Deneyim</dt>
            <dd>{profile?.experienceLevel ? EXPERIENCE_LABELS[profile.experienceLevel] : "—"}</dd>
            <dt className="text-muted-foreground">Kaynak</dt>
            <dd>{profile?.acquisitionSource ?? "—"}</dd>
            <dt className="text-muted-foreground">Kampanya</dt>
            <dd>{profile?.campaignTag ?? "—"}</dd>
            <dt className="text-muted-foreground">İlk temas</dt>
            <dd className="font-mono text-xs break-all">
              {profile?.attribution
                ? Object.entries(profile.attribution)
                    .map(([k, v]) => `${k}=${v}`)
                    .join(" · ")
                : "—"}
            </dd>
          </dl>
        </Section>

        <Section title="İzinler (geçerli durum)">
          {currentConsents.size === 0 ? (
            <p className="text-muted-foreground text-sm">Kayıt yok.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {[...currentConsents.values()].map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-2">
                  <span className="min-w-40">{CONSENT_LABELS[c.consentType] ?? c.consentType}</span>
                  <Badge tone={c.status === "granted" ? "ok" : "bad"}>
                    {c.status === "granted" ? "Verildi" : "Geri çekildi"}
                  </Badge>
                  <span className="text-muted-foreground text-xs">
                    {formatDateTime(c.capturedAt)} · {c.source} · {c.policyVersion}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-muted-foreground mt-3 text-xs">
            Toplam {d.consents.length} izin kaydı (geçmiş dahil).
          </p>
        </Section>
      </div>

      <Section title="Kurs ilerlemesi">
        {d.progress.length === 0 ? (
          <p className="text-muted-foreground text-sm">Henüz başlamadı.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {d.progress.map((p) => (
              <li key={`${p.course}-${p.position}`} className="flex gap-3">
                <span className="text-muted-foreground w-6 tabular-nums">{p.position}.</span>
                <span className="flex-1">{p.lesson}</span>
                <Badge tone={p.status === "completed" ? "ok" : "muted"}>
                  {p.status === "completed"
                    ? `Tamamlandı ${formatDateTime(p.completedAt)}`
                    : "Başladı"}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Siparişler">
        {d.orders.length === 0 ? (
          <p className="text-muted-foreground text-sm">Sipariş yok.</p>
        ) : (
          <div className="space-y-4">
            {d.orders.map((o) => (
              <div key={o.id} className="border-border rounded-lg border p-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <strong>{o.program}</strong>
                  <span className="tabular-nums">{formatPrice(o.amount, o.currency)}</span>
                  <Badge
                    tone={o.status === "paid" ? "ok" : o.status === "pending" ? "warn" : "bad"}
                  >
                    {ORDER_STATUS_LABELS[o.status]}
                  </Badge>
                  <span className="text-muted-foreground text-xs">
                    {formatDateTime(o.createdAt)} · {o.provider ?? "—"} / {o.paymentStatus ?? "—"}
                    {o.failureReason ? ` · ${o.failureReason}` : ""}
                  </span>
                </div>
                <p className="text-muted-foreground mt-1 font-mono text-xs">{o.id}</p>
                {o.status === "paid" ? (
                  <details className="mt-3">
                    <summary className="text-destructive cursor-pointer text-sm font-medium">
                      İade başlat
                    </summary>
                    <ActionForm
                      action={refundOrderAction.bind(null, o.id)}
                      submitLabel="Tam iade yap ve erişimi kapat"
                      variant="destructive"
                      className="mt-3 max-w-sm space-y-3"
                    >
                      <p className="text-muted-foreground text-xs">
                        Ödeme sağlayıcısı üzerinden tutarın tamamı iade edilir, program erişimi
                        kapatılır.
                      </p>
                      <Field label="Onay için IADE yaz" name="confirm" />
                    </ActionForm>
                  </details>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Section>

      {d.enrollments.map((e) => (
        <Section key={e.id} title={`Mentorluk kaydı · ${ENROLLMENT_LABELS[e.enrollmentStatus]}`}>
          {e.onboardingData ? (
            <dl className="grid gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
              {Object.entries(e.onboardingData).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-muted-foreground">{ONBOARDING_LABELS[k] ?? k}</dt>
                  <dd className="whitespace-pre-wrap">
                    {k === "submittedAt" ? formatDateTime(String(v)) : formatValue(k, v)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-muted-foreground text-sm">Başlangıç formu henüz doldurulmadı.</p>
          )}
        </Section>
      ))}

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Section title="E-postalar">
          <Table head={["Şablon", "Plan", "Durum"]}>
            {d.emails.map((j) => (
              <tr key={j.id}>
                <td className="py-2 pr-4">{EMAIL_LABELS[j.template] ?? j.template}</td>
                <td className="py-2 pr-4 whitespace-nowrap">{formatDateTime(j.scheduledAt)}</td>
                <td className="py-2 pr-4">
                  {j.sentAt ? (
                    <Badge tone="ok">Gönderildi</Badge>
                  ) : j.cancelledAt ? (
                    <Badge>İptal: {j.lastError}</Badge>
                  ) : (
                    <Badge tone="warn">
                      Bekliyor{j.lastError ? `: ${j.lastError.slice(0, 30)}` : ""}
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </Section>

        <Section title="Olay geçmişi (son 100)">
          <ol className="max-h-96 space-y-1 overflow-y-auto text-sm">
            {d.events.map((ev) => (
              <li key={ev.id} className="flex gap-3">
                <span className="text-muted-foreground w-28 shrink-0 text-xs">
                  {formatDateTime(ev.occurredAt)}
                </span>
                <span className="font-mono text-xs">{ev.eventName}</span>
              </li>
            ))}
          </ol>
        </Section>
      </div>

      <Section title="KVKK talepleri">
        <div className="flex flex-wrap gap-6">
          <div className="max-w-sm space-y-2">
            <h3 className="font-sans text-sm font-semibold">Veri dışa aktarma</h3>
            <p className="text-muted-foreground text-xs">
              Kişiye ait tüm kayıtların JSON dökümü. İşlem kayıt altına alınır.
            </p>
            <a
              href={`/api/admin/kullanicilar/${user.id}/disa-aktar`}
              className="text-sm font-medium underline"
            >
              JSON indir
            </a>
          </div>
          {!deleted && user.role !== "admin" ? (
            <div className="max-w-sm">
              <h3 className="text-destructive font-sans text-sm font-semibold">
                Silme (anonimleştirme)
              </h3>
              <p className="text-muted-foreground mt-2 text-xs">
                E-posta, ad, profil, oturumlar ve onboarding yanıtları silinir. Sipariş/fatura
                kayıtları yasal saklama süresi boyunca, izin kayıtları ispat için kişisel veri
                içermeden tutulur. Geri alınamaz.
              </p>
              <ActionForm
                action={anonymizeUserAction.bind(null, user.id)}
                submitLabel="Kalıcı olarak anonimleştir"
                variant="destructive"
                className="mt-3 space-y-3"
              >
                <Field label="Onay için kullanıcının e-postasını yaz" name="confirm" />
              </ActionForm>
            </div>
          ) : null}
        </div>
      </Section>
    </div>
  );
}
