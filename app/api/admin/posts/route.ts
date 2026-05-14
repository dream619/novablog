import { and, desc, eq, like } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { ulid } from 'ulid';

import { getDb, schema } from '@/db';
import { auth } from '@/lib/auth';

interface PostPayload {
  slug: string;
  title: string;
  summary?: string;
  bodyMarkdown?: string;
  tags?: string[];
  published?: boolean;
  featured?: boolean;
  coverImage?: string | null;
  attachmentFileName?: string | null;
  attachmentFilePath?: string | null;
  attachmentFileSize?: number | null;
  attachmentPrice?: number | null;
  attachmentCurrency?: string | null;
  attachmentDescription?: string | null;
  attachmentStripeLink?: string | null;
  attachmentChinaQr?: string | null;
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json()) as PostPayload;
  const now = new Date().toISOString();
  const db = getDb();

  const existing = db.select().from(schema.posts).where(eq(schema.posts.slug, body.slug)).get();
  if (existing) {
    return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
  }

  const post = {
    id: ulid(),
    slug: body.slug,
    title: body.title,
    summary: body.summary || '',
    bodyMdx: body.bodyMarkdown || '',
    tags: JSON.stringify(body.tags || []),
    published: body.published ? 1 : 0,
    featured: body.featured ? 1 : 0,
    coverImage: body.coverImage || null,
    createdAt: now,
    updatedAt: now,
    attachmentFileName: body.attachmentFileName || null,
    attachmentFilePath: body.attachmentFilePath || null,
    attachmentFileSize: body.attachmentFileSize || null,
    attachmentPrice: body.attachmentPrice || null,
    attachmentCurrency: body.attachmentCurrency || 'CNY',
    attachmentDescription: body.attachmentDescription || null,
    attachmentStripeLink: body.attachmentStripeLink || null,
    attachmentChinaQr: body.attachmentChinaQr || null,
  };

  db.insert(schema.posts).values(post).run();

  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath('/feed.xml');

  return NextResponse.json({ success: true, slug: post.slug });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const url = new URL(req.url);
  const search = url.searchParams.get('search') || '';
  const page = Number.parseInt(url.searchParams.get('page') || '1', 10);
  const pageSize = 20;

  const conditions = [];
  if (search) {
    conditions.push(like(schema.posts.title, `%${search}%`));
  }

  const allPosts = db
    .select()
    .from(schema.posts)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(schema.posts.createdAt))
    .all();

  const total = allPosts.length;
  const paged = allPosts.slice((page - 1) * pageSize, page * pageSize);
  const publishedCount = allPosts.filter((post) => Boolean(post.published)).length;

  return NextResponse.json({
    posts: paged.map((post) => ({ ...post, tags: JSON.parse(post.tags), bodyMarkdown: post.bodyMdx })),
    total,
    publishedCount,
    draftCount: total - publishedCount,
    page,
    totalPages: Math.ceil(total / pageSize),
  });
}
