import 'server-only';

import { desc, eq } from 'drizzle-orm';
import { unstable_noStore as noStore } from 'next/cache';

import { getDb, schema } from '@/db';

export interface AttachmentData {
  fileName: string;
  filePath: string;
  fileSize: number;
  price: number;
  currency: string;
  description?: string;
  stripePaymentLink?: string;
  paymentChinaUrl?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  bodyMarkdown: string;
  tags: string[];
  published: boolean;
  featured: boolean;
  coverImage?: string | null;
  createdAt: string;
  updatedAt: string;
  date: string;
  readingTime: number;
  viewCount: number;
  attachment?: AttachmentData;
}

export interface AboutPageData {
  title: string;
  content: string;
}

function normalizeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

function parseTags(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((tag): tag is string => typeof tag === 'string') : [];
  } catch {
    return [];
  }
}

function getReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function mapPost(row: typeof schema.posts.$inferSelect): BlogPost {
  const tags = parseTags(row.tags);
  const bodyMarkdown = row.bodyMdx ?? '';

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    bodyMarkdown,
    tags,
    published: Boolean(row.published),
    featured: Boolean(row.featured),
    coverImage: row.coverImage,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    date: row.createdAt,
    readingTime: getReadingTime(bodyMarkdown),
    viewCount: row.viewCount ?? 0,
    attachment: row.attachmentFileName && row.attachmentFilePath && row.attachmentFileSize && row.attachmentPrice
      ? {
          fileName: row.attachmentFileName,
          filePath: row.attachmentFilePath,
          fileSize: row.attachmentFileSize,
          price: row.attachmentPrice,
          currency: row.attachmentCurrency ?? 'CNY',
          description: row.attachmentDescription ?? undefined,
          stripePaymentLink: row.attachmentStripeLink ?? undefined,
          paymentChinaUrl: row.attachmentChinaQr ?? undefined,
        }
      : undefined,
  };
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  noStore();
  const db = getDb();
  const rows = db
    .select()
    .from(schema.posts)
    .where(eq(schema.posts.published, 1))
    .orderBy(desc(schema.posts.createdAt))
    .all();

  return rows.map(mapPost);
}

export async function getHomeData() {
  noStore();
  const all = await getPublishedPosts();
  return {
    featured: all.filter((post) => post.featured),
    recent: all.slice(0, 6),
  };
}

export async function getPaginatedPosts(page = 1, pageSize = 10) {
  noStore();
  const all = await getPublishedPosts();
  const safePage = Math.max(1, page);

  return {
    posts: all.slice((safePage - 1) * pageSize, safePage * pageSize),
    total: all.length,
    totalPages: Math.max(1, Math.ceil(all.length / pageSize)),
    page: safePage,
  };
}

export async function getPost(slug: string): Promise<BlogPost | null> {
  noStore();
  const db = getDb();
  const normalizedSlug = normalizeSlug(slug);
  const row = db
    .select()
    .from(schema.posts)
    .where(eq(schema.posts.slug, normalizedSlug))
    .get();

  if (!row || !row.published) {
    return null;
  }

  return mapPost(row);
}

export async function getAnyPost(slug: string): Promise<BlogPost | null> {
  noStore();
  const db = getDb();
  const normalizedSlug = normalizeSlug(slug);
  const row = db
    .select()
    .from(schema.posts)
    .where(eq(schema.posts.slug, normalizedSlug))
    .get();

  return row ? mapPost(row) : null;
}

export async function getAboutPage(): Promise<AboutPageData> {
  noStore();
  const db = getDb();
  const rows = db.select().from(schema.settings).all();
  const settings = new Map(rows.map((row) => [row.key, row.value]));

  return {
    title: settings.get('page_about_title') || 'About',
    content:
      settings.get('page_about_content') ||
      'This is a personal blog built on Next.js, with all articles stored in SQLite.',
  };
}
