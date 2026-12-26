import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { CommunicationToggle } from "@/components/account/communication-toggle";
import { DeletionRequestForm } from "@/components/account/deletion-request-form";
import { ProfileForm } from "@/components/account/profile-form";
import { ProgressBar } from "@/components/course/progress-bar";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/ui/skeleton";
import { computeCourseProgress } from "@/lib/course/progress";
import { logout } from "@/server/account/actions";
import { getAccount } from "@/server/account/queries";
import { requireUser } from "@/server/auth/guards";
import { getDefaultCourseSlug, getPublishedCourse, getUserProgress } from "@/server/course/queries";
import { formatPrice } from "@/server/mentorship/queries";

export const metadata: Metadata = { title: "Hesabım", robots: { index: false } };

const ORDER_LABELS: Record<string, string> = {
  paid: "Ödendi",
  pending: "Ödeme bekleniyor",
  refunded: "İade edildi",
};

const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  dateStyle: "long",
});

export default function AccountPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-16">
      <Suspense fallback={<PageSkeleton />}>
        <Account />
      </Suspense>
    </div>
  );
}

function Row({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="border-border grid gap-5 border-t py-10 md:grid-cols-[14rem_1fr] md:gap-12"
    >
      <div>
        <h2 id={id} className="text-xl font-semibold">
          {title}
        </h2>
        {description ? (
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{description}</p>
        ) : null}
      </div>
      <div>{children}</div>
    </section>
  );
}

async function loadCourseProgress(userId: string) {
  const slug = await getDefaultCourseSlug();
  const course = slug ? await getPublishedCourse(slug) : null;
  if (!course) return null;
  const rows = await getUserProgress(
    userId,
    course.lessons.map((l) => l.id),
  );
  return { course, progress: computeCourseProgress(course.lessons, rows) };
}

async function Account() {
  const user = await requireUser("/hesabim");
  const [account, learning] = await Promise.all([getAccount(user.id), loadCourseProgress(user.id)]);
  const { enrollment } = account;
  const next = learning?.progress.nextLesson;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-10">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Hesabım</h1>
          <p className="text-muted-foreground mt-2 break-all">{user.email}</p>
        </div>
        <form action={logout}>
          <Button type="submit" variant="outline" size="xl">
            Çıkış yap
          </Button>
        </form>
      </div>

      {learning ? (
        <Row id="hesap-kurs" title="Mini kurs">
          <p className="mb-4 font-semibold">{learning.course.title}</p>
          <ProgressBar
            completed={learning.progress.completedCount}
            total={learning.progress.total}
            percent={learning.progress.percent}
          />
          <Button asChild size="xl" className="mt-6">
            <Link href={`/kurs/${learning.course.slug}${next ? `/${next.slug}` : ""}`}>
              {next
                ? learning.progress.hasStarted
                  ? "Kaldığın yerden devam et"
                  : "İlk derse başla"
                : "Dersleri tekrar gözden geçir"}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </Row>
      ) : null}

      <Row id="hesap-mentorluk" title="Mentorluk ve siparişler">
        {enrollment ? (
          <div className="border-primary/25 bg-accent mb-5 rounded-xl border p-5">
            <p className="font-semibold">Mentorluk kaydın aktif</p>
            <p className="mt-1 text-sm leading-relaxed">
              {enrollment.enrollmentStatus === "active"
                ? "Sıradaki adım, hedeflerini paylaşacağın kısa başlangıç formu."
                : "Başlangıç formunu doldurdun. Görüşme planlama adımını buradan açabilirsin."}
            </p>
            <Button asChild size="xl" className="mt-4">
              <Link href="/mentorluk/baslangic">
                {enrollment.enrollmentStatus === "active"
                  ? "Başlangıç formunu doldur"
                  : "Görüşme planlama"}
              </Link>
            </Button>
          </div>
        ) : null}
        {account.orders.length > 0 ? (
          <ul className="divide-border border-border divide-y border-y">
            {account.orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
                <span>
                  <span className="font-medium">{o.program}</span>
                  <span className="text-muted-foreground block text-sm">
                    {dateFmt.format(o.createdAt)}, {ORDER_LABELS[o.status] ?? o.status}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">
                  {formatPrice(o.amount, o.currency)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground leading-relaxed">
            Henüz siparişin yok.{" "}
            <Link href="/mentorluk" className="text-foreground underline underline-offset-4">
              Mentorluk programını incele
            </Link>
          </p>
        )}
      </Row>

      <Row id="hesap-bilgiler" title="Bilgilerim" description="Hepsi isteğe bağlı.">
        <ProfileForm
          name={user.name}
          marketInterest={account.profile?.marketInterest ?? null}
          experienceLevel={account.profile?.experienceLevel ?? null}
        />
      </Row>

      <Row
        id="hesap-iletisim"
        title="E-posta tercihleri"
        description="Giriş bağlantısı ve sipariş bildirimleri her durumda gönderilir."
      >
        <div className="divide-border border-border divide-y border-y">
          <CommunicationToggle
            scope="reminders"
            enabled={account.communication.reminders}
            label="Kurs hatırlatmaları"
            description="Yarım kalan dersler ve kursu verimli kullanma önerileri."
          />
          <CommunicationToggle
            scope="marketing"
            enabled={account.communication.marketing}
            label="Yeni içerikler ve mentorluk"
            description="Yeni dersler, eğitim içerikleri ve mentorluk programı hakkında bilgilendirme."
          />
        </div>
      </Row>

      <Row
        id="hesap-veri"
        title="Verilerim"
        description="KVKK kapsamındaki haklarını buradan kullanabilirsin."
      >
        <Button asChild variant="outline" size="xl">
          {/* Dosya indirme: istemci yönlendirmesi değil, düz bağlantı olmalı. */}
          <a href="/api/hesabim/verilerim" download>
            Verilerimi indir (JSON)
          </a>
        </Button>
        <div className="mt-8">
          {account.deletionRequestedAt ? (
            <p role="status" className="bg-paper rounded-[10px] px-4 py-3 text-sm leading-relaxed">
              Hesap silme talebini {dateFmt.format(account.deletionRequestedAt)} tarihinde aldık.
              Talebin inceleniyor.
            </p>
          ) : user.role === "admin" ? null : (
            <DeletionRequestForm />
          )}
        </div>
      </Row>
    </>
  );
}
