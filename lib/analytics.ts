import 'server-only';

import crypto from 'node:crypto';

import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { ulid } from 'ulid';

import { getDb, schema } from '@/db';

export interface TrackPageViewInput {
  visitorId: string;
  path: string;
  pageType: 'page' | 'post';
  postSlug?: string;
  postTitle?: string;
  referer?: string | null;
  userAgent?: string | null;
  ip?: string | null;
}

export interface AnalyticsOverview {
  totalPageViews: number;
  uniqueVisitors: number;
  todayViews: number;
  last24HoursViews: number;
  topPosts: Array<{ slug: string; title: string; viewCount: number }>;
  topPages: Array<{ path: string; count: number }>;
  dailyViews: Array<{ date: string; count: number }>;
  hourlyViews: Array<{ hour: number; count: number }>;
}

function formatDatePart(value: number) {
  return value.toString().padStart(2, '0');
}

function getLocalDateParts(date: Date) {
  return {
    date: `${date.getFullYear()}-${formatDatePart(date.getMonth() + 1)}-${formatDatePart(date.getDate())}`,
    hour: date.getHours(),
  };
}

function hashIp(ip: string | null | undefined) {
  if (!ip) {
    return null;
  }

  return crypto.createHash('sha256').update(ip).digest('hex');
}

export async function trackPageView(input: TrackPageViewInput) {
  const db = getDb();
  const now = new Date();
  const { date, hour } = getLocalDateParts(now);

  db.insert(schema.pageViews)
    .values({
      id: ulid(),
      visitorId: input.visitorId,
      path: input.path,
      pageType: input.pageType,
      postSlug: input.postSlug ?? null,
      postTitle: input.postTitle ?? null,
      referer: input.referer ?? null,
      userAgent: input.userAgent ?? null,
      ipHash: hashIp(input.ip),
      viewedAt: now.toISOString(),
      viewedDate: date,
      viewedHour: hour,
    })
    .run();

  if (input.pageType === 'post' && input.postSlug) {
    db.update(schema.posts)
      .set({ viewCount: sql`${schema.posts.viewCount} + 1` })
      .where(eq(schema.posts.slug, input.postSlug))
      .run();
  }
}

export async function getAnalyticsOverview(): Promise<AnalyticsOverview> {
  const db = getDb();
  const now = new Date();
  const last24HoursIso = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const last7Days = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
  const { date: todayDate } = getLocalDateParts(now);

  const [totalsRow] = db
    .select({
      totalPageViews: sql<number>`count(*)`,
      uniqueVisitors: sql<number>`count(distinct ${schema.pageViews.visitorId})`,
    })
    .from(schema.pageViews)
    .all();

  const [todayRow] = db
    .select({ count: sql<number>`count(*)` })
    .from(schema.pageViews)
    .where(eq(schema.pageViews.viewedDate, todayDate))
    .all();

  const [last24HoursRow] = db
    .select({ count: sql<number>`count(*)` })
    .from(schema.pageViews)
    .where(gte(schema.pageViews.viewedAt, last24HoursIso))
    .all();

  const topPosts = db
    .select({
      slug: schema.posts.slug,
      title: schema.posts.title,
      viewCount: schema.posts.viewCount,
    })
    .from(schema.posts)
    .where(eq(schema.posts.published, 1))
    .orderBy(desc(schema.posts.viewCount))
    .limit(5)
    .all();

  const topPages = db
    .select({
      path: schema.pageViews.path,
      count: sql<number>`count(*)`,
    })
    .from(schema.pageViews)
    .groupBy(schema.pageViews.path)
    .orderBy(desc(sql<number>`count(*)`))
    .limit(8)
    .all();

  const dailyRows = db
    .select({
      date: schema.pageViews.viewedDate,
      count: sql<number>`count(*)`,
    })
    .from(schema.pageViews)
    .where(gte(schema.pageViews.viewedDate, getLocalDateParts(last7Days).date))
    .groupBy(schema.pageViews.viewedDate)
    .orderBy(schema.pageViews.viewedDate)
    .all();

  const hourlyRows = db
    .select({
      hour: schema.pageViews.viewedHour,
      count: sql<number>`count(*)`,
    })
    .from(schema.pageViews)
    .where(gte(schema.pageViews.viewedAt, last24HoursIso))
    .groupBy(schema.pageViews.viewedHour)
    .orderBy(schema.pageViews.viewedHour)
    .all();

  return {
    totalPageViews: totalsRow?.totalPageViews ?? 0,
    uniqueVisitors: totalsRow?.uniqueVisitors ?? 0,
    todayViews: todayRow?.count ?? 0,
    last24HoursViews: last24HoursRow?.count ?? 0,
    topPosts,
    topPages,
    dailyViews: dailyRows,
    hourlyViews: hourlyRows,
  };
}

export async function getPageViewCountForPost(slug: string) {
  const db = getDb();
  const [row] = db
    .select({ count: schema.posts.viewCount })
    .from(schema.posts)
    .where(eq(schema.posts.slug, slug))
    .limit(1)
    .all();

  return row?.count ?? 0;
}
