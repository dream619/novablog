import { NextRequest, NextResponse } from 'next/server';
import { getDb, schema } from '@/db';
import { auth } from '@/lib/auth';
import { eq, like, desc, and } from 'drizzle-orm';
import { ulid } from 'ulid';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const now = new Date().toISOString();
  const db = getDb();

  const existing = await db.select().from(schema.posts).where(eq(schema.posts.slug, body.slug)).get();
  if (existing) {
    return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
  }

  const post = {
    id: ulid(),
    slug: body.slug,
    title: body.title,
    summary: body.summary || '',
    bodyMdx: body.bodyMdx || '',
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

  await db.insert(schema.posts).values(post).run();

  return NextResponse.json({ success: true, slug: post.slug });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const url = new URL(req.url);
  const search = url.searchParams.get('search') || '';
  const page = parseInt(url.searchParams.get('page') || '1');
  const pageSize = 20;

  const conditions = [];
  if (search) {
    conditions.push(like(schema.posts.title, `%${search}%`));
  }

  const allPosts = await db.select()
    .from(schema.posts)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(schema.posts.createdAt))
    .all();

  const total = allPosts.length;
  const paged = allPosts.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json({
    posts: paged.map(p => ({ ...p, tags: JSON.parse(p.tags) })),
    total,
    page,
    totalPages: Math.ceil(total / pageSize),
  });
}
