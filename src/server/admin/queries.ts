import "server-only";
import { and, asc, count, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { rate } from "@/lib/admin/format";
import { db, schema } from "@/server/db";

// ---------------------------------------------------------------------------
// Analitik huni (claude.md 9.2)
// ---------------------------------------------------------------------------

export type FunnelFilter = { from: Date; to: Date; source?: string; campaign?: string };

/** Anonim olaylarda kaynak olay çerezinden, kullanıcı olaylarında lead profilinden gelir. */
function attributionFilter(f: FunnelFilter): SQL {
  const parts: SQL[] = [sql`e.occurred_at >= ${f.from} and e.occurred_at < ${f.to}`];
  if (f.source) {
    parts.push(
      sql`coalesce(lp.acquisition_source, e.attribution->>'utm_source', 'direct') = ${f.source}`,
    );
  }
  if (f.campaign) {
    parts.push(
      sql`coalesce(lp.campaign_tag, e.attribution->>'utm_campaign', e.attribution->>'utm_content') = ${f.campaign}`,
    );
  }
  return sql.join(parts, sql` and `);
}

export async function getFunnel(f: FunnelFilter) {
  const where = attributionFilter(f);
  const [row] = (
    await db.execute<Record<string, string>>(sql`
      select
        count(distinct e.anonymous_id) filter (where e.event_name = 'landing_page_view') as visitors,
        count(distinct e.anonymous_id) filter (where e.event_name = 'lead_form_started') as form_started,
        count(distinct e.user_id) filter (where e.event_name = 'lead_form_completed') as signups,
        count(distinct e.user_id) filter (where e.event_name = 'email_verified') as verified,
        count(distinct e.user_id) filter (where e.event_name = 'course_started') as course_started,
        count(distinct e.user_id) filter (where e.event_name = 'course_completed') as course_completed,
        count(distinct coalesce(e.user_id, e.anonymous_id)) filter (where e.event_name = 'mentorship_page_viewed') as mentorship_viewed,
        count(distinct e.user_id) filter (where e.event_name = 'checkout_started') as checkout_started,
        count(*) filter (where e.event_name = 'payment_succeeded') as payments,
        count(distinct e.user_id) filter (where e.event_name = 'payment_succeeded') as customers,
        count(*) filter (where e.event_name = 'payment_failed') as payments_failed,
        count(*) filter (where e.event_name = 'refund_completed') as refunds,
        count(*) filter (where e.event_name = 'consent_withdrawn') as consent_withdrawn
      from analytics_events e
      left join lead_profiles lp on lp.user_id = e.user_id
      where ${where}
    `)
  ).rows;

  // Kohort: bu aralıkta kayıt olanlardan (herhangi bir zamanda) müşteri olanlar.
  const [cohort] = (
    await db.execute<{ leads: string; converted: string }>(sql`
      select count(distinct e.user_id) as leads,
        count(distinct e.user_id) filter (where exists (
          select 1 from analytics_events p
          where p.user_id = e.user_id and p.event_name = 'payment_succeeded'
        )) as converted
      from analytics_events e
      left join lead_profiles lp on lp.user_id = e.user_id
      where e.event_name = 'lead_form_completed' and ${where}
    `)
  ).rows;

  const n = Object.fromEntries(Object.entries(row ?? {}).map(([k, v]) => [k, Number(v)])) as Record<
    string,
    number
  >;
  return {
    counts: n,
    rates: {
      landingConversion: rate(n.signups, n.visitors),
      courseActivation: rate(n.course_started, n.signups),
      courseCompletion: rate(n.course_completed, n.course_started),
      checkoutConversion: rate(n.customers, n.checkout_started),
      leadToCustomer: rate(Number(cohort?.converted ?? 0), Number(cohort?.leads ?? 0)),
      refundRate: rate(n.refunds, n.payments),
    },
    cohort: { leads: Number(cohort?.leads ?? 0), converted: Number(cohort?.converted ?? 0) },
  };
}

/** Kaynak/kampanya kırılımı: kayıtlar ve müşteriler (kayıt tarihine göre). */
export async function getSourceBreakdown(f: Pick<FunnelFilter, "from" | "to">) {
  const rows = await db.execute<{
    source: string;
    campaign: string | null;
    signups: string;
    customers: string;
  }>(sql`
    select coalesce(lp.acquisition_source, 'bilinmiyor') as source, lp.campaign_tag as campaign,
      count(*) as signups,
      count(*) filter (where u.lead_stage in ('customer', 'onboarded')) as customers
    from users u
    join lead_profiles lp on lp.user_id = u.id
    where u.created_at >= ${f.from} and u.created_at < ${f.to}
    group by 1, 2
    order by signups desc
    limit 50
  `);
  return rows.rows.map((r) => ({
    ...r,
    signups: Number(r.signups),
    customers: Number(r.customers),
  }));
}

/** Filtre seçenekleri için bilinen kaynak ve kampanyalar. */
export async function getAttributionOptions() {
  const rows = await db
    .selectDistinct({
      source: schema.leadProfiles.acquisitionSource,
      campaign: schema.leadProfiles.campaignTag,
    })
    .from(schema.leadProfiles)
    .limit(200);
  const sources = [...new Set(rows.map((r) => r.source).filter(Boolean))] as string[];
  const campaigns = [...new Set(rows.map((r) => r.campaign).filter(Boolean))] as string[];
  return { sources: sources.sort(), campaigns: campaigns.sort() };
}

// ---------------------------------------------------------------------------
// Lead / kullanıcı
// ---------------------------------------------------------------------------

export const LEAD_PAGE_SIZE = 50;
type LeadStage = (typeof schema.leadStage.enumValues)[number];

export async function listLeads(p: {
  q?: string;
  stage?: string;
  source?: string;
  campaign?: string;
  page: number;
}) {
  const conds: SQL[] = [];
  if (p.q) {
    const like = `%${p.q.replace(/[%_\\]/g, "\\$&")}%`;
    conds.push(or(ilike(schema.users.email, like), ilike(schema.users.name, like))!);
  }
  if (p.stage && (schema.leadStage.enumValues as readonly string[]).includes(p.stage)) {
    conds.push(eq(schema.users.leadStage, p.stage as LeadStage));
  }
  if (p.source) conds.push(eq(schema.leadProfiles.acquisitionSource, p.source));
  if (p.campaign) conds.push(eq(schema.leadProfiles.campaignTag, p.campaign));
  const where = conds.length ? and(...conds) : undefined;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: schema.users.id,
        email: schema.users.email,
        name: schema.users.name,
        role: schema.users.role,
        stage: schema.users.leadStage,
        verified: schema.users.emailVerified,
        status: schema.users.accountStatus,
        createdAt: schema.users.createdAt,
        source: schema.leadProfiles.acquisitionSource,
        campaign: schema.leadProfiles.campaignTag,
        market: schema.leadProfiles.marketInterest,
      })
      .from(schema.users)
      .leftJoin(schema.leadProfiles, eq(schema.leadProfiles.userId, schema.users.id))
      .where(where)
      .orderBy(desc(schema.users.createdAt))
      .limit(LEAD_PAGE_SIZE)
      .offset((p.page - 1) * LEAD_PAGE_SIZE),
    db
      .select({ total: count() })
      .from(schema.users)
      .leftJoin(schema.leadProfiles, eq(schema.leadProfiles.userId, schema.users.id))
      .where(where),
  ]);
  return { rows, total };
}

export async function getUserDetail(userId: string) {
  const user = await db.query.users.findFirst({ where: eq(schema.users.id, userId) });
  if (!user) return null;

  const [profile, consents, orders, enrollments, events, emails, progress, deletion] =
    await Promise.all([
      db.query.leadProfiles.findFirst({ where: eq(schema.leadProfiles.userId, userId) }),
      db.query.consents.findMany({
        where: eq(schema.consents.userId, userId),
        orderBy: desc(schema.consents.capturedAt),
      }),
      db
        .select({
          id: schema.orders.id,
          status: schema.orders.orderStatus,
          amount: schema.orders.amount,
          currency: schema.orders.currency,
          createdAt: schema.orders.createdAt,
          program: schema.mentorshipPrograms.title,
          paymentStatus: schema.payments.paymentStatus,
          provider: schema.payments.provider,
          failureReason: schema.payments.failureReason,
        })
        .from(schema.orders)
        .innerJoin(
          schema.mentorshipPrograms,
          eq(schema.mentorshipPrograms.id, schema.orders.programId),
        )
        .leftJoin(schema.payments, eq(schema.payments.orderId, schema.orders.id))
        .where(eq(schema.orders.userId, userId))
        .orderBy(desc(schema.orders.createdAt)),
      db.query.enrollments.findMany({
        where: eq(schema.enrollments.userId, userId),
        orderBy: desc(schema.enrollments.createdAt),
      }),
      db.query.analyticsEvents.findMany({
        where: eq(schema.analyticsEvents.userId, userId),
        orderBy: desc(schema.analyticsEvents.occurredAt),
        limit: 100,
        columns: { id: true, eventName: true, occurredAt: true, properties: true },
      }),
      db.query.emailJobs.findMany({
        where: eq(schema.emailJobs.userId, userId),
        orderBy: desc(schema.emailJobs.scheduledAt),
        limit: 30,
      }),
      db
        .select({
          course: schema.courses.title,
          lesson: schema.lessons.title,
          position: schema.lessons.position,
          status: schema.lessonProgress.status,
          completedAt: schema.lessonProgress.completedAt,
        })
        .from(schema.lessonProgress)
        .innerJoin(schema.lessons, eq(schema.lessons.id, schema.lessonProgress.lessonId))
        .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId))
        .where(eq(schema.lessonProgress.userId, userId))
        .orderBy(asc(schema.courses.title), asc(schema.lessons.position)),
      db.query.dataRequests.findFirst({
        where: and(
          eq(schema.dataRequests.userId, userId),
          eq(schema.dataRequests.type, "delete"),
          eq(schema.dataRequests.status, "pending"),
        ),
        columns: { requestedAt: true },
      }),
    ]);

  return {
    user,
    profile,
    consents,
    orders,
    enrollments,
    events,
    emails,
    progress,
    deletionRequestedAt: deletion?.requestedAt ?? null,
  };
}

// ---------------------------------------------------------------------------
// İçerik ve siparişler
// ---------------------------------------------------------------------------

export async function listCoursesWithLessons() {
  const courses = await db.query.courses.findMany({ orderBy: asc(schema.courses.createdAt) });
  const lessons = courses.length
    ? await db.query.lessons.findMany({
        where: inArray(
          schema.lessons.courseId,
          courses.map((c) => c.id),
        ),
        orderBy: asc(schema.lessons.position),
      })
    : [];
  return courses.map((c) => ({ ...c, lessons: lessons.filter((l) => l.courseId === c.id) }));
}

/** Kullanıcıların /hesabim üzerinden açtığı, henüz sonuçlanmamış silme talepleri. */
export async function listPendingDeletionRequests() {
  return db
    .select({
      id: schema.dataRequests.id,
      requestedAt: schema.dataRequests.requestedAt,
      userId: schema.users.id,
      email: schema.users.email,
    })
    .from(schema.dataRequests)
    .innerJoin(schema.users, eq(schema.users.id, schema.dataRequests.userId))
    .where(and(eq(schema.dataRequests.type, "delete"), eq(schema.dataRequests.status, "pending")))
    .orderBy(asc(schema.dataRequests.requestedAt));
}

export const ORDER_PAGE_SIZE = 50;

export async function listOrders(p: { status?: string; page: number }) {
  type OrderStatus = (typeof schema.orderStatus.enumValues)[number];
  const where =
    p.status && (schema.orderStatus.enumValues as readonly string[]).includes(p.status)
      ? eq(schema.orders.orderStatus, p.status as OrderStatus)
      : undefined;
  return db
    .select({
      id: schema.orders.id,
      status: schema.orders.orderStatus,
      amount: schema.orders.amount,
      currency: schema.orders.currency,
      createdAt: schema.orders.createdAt,
      userId: schema.users.id,
      email: schema.users.email,
      program: schema.mentorshipPrograms.title,
      paymentStatus: schema.payments.paymentStatus,
      enrollmentStatus: schema.enrollments.enrollmentStatus,
    })
    .from(schema.orders)
    .innerJoin(schema.users, eq(schema.users.id, schema.orders.userId))
    .innerJoin(schema.mentorshipPrograms, eq(schema.mentorshipPrograms.id, schema.orders.programId))
    .leftJoin(schema.payments, eq(schema.payments.orderId, schema.orders.id))
    .leftJoin(schema.enrollments, eq(schema.enrollments.orderId, schema.orders.id))
    .where(where)
    .orderBy(desc(schema.orders.createdAt))
    .limit(ORDER_PAGE_SIZE)
    .offset((p.page - 1) * ORDER_PAGE_SIZE);
}
