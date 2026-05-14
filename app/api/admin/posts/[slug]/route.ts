import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

import { getDb, schema } from '@/db';
import { auth } from '@/lib/auth';

interface PostPayload {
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

function normalizeSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const { slug } = await params;
  const normalizedSlug = normalizeSlug(slug);
  const post = db.select().from(schema.posts).where(eq(schema.posts.slug, normalizedSlug)).get();

  if (!post) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({
    ...post,
    tags: JSON.parse(post.tags),
    bodyMarkdown: post.bodyMdx,
  });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const { slug } = await params;
  const normalizedSlug = normalizeSlug(slug);
  const body = (await req.json()) as PostPayload;

  const existing = db.select().from(schema.posts).where(eq(schema.posts.slug, normalizedSlug)).get();
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  db.update(schema.posts)
    .set({
      title: body.title,
      summary: body.summary || '',
      bodyMdx: body.bodyMarkdown || '',
      tags: JSON.stringify(body.tags || []),
      published: body.published ? 1 : 0,
      featured: body.featured ? 1 : 0,
      coverImage: body.coverImage || null,
      updatedAt: new Date().toISOString(),
      attachmentFileName: body.attachmentFileName || null,
      attachmentFilePath: body.attachmentFilePath || null,
      attachmentFileSize: body.attachmentFileSize || null,
      attachmentPrice: body.attachmentPrice || null,
      attachmentCurrency: body.attachmentCurrency || 'CNY',
      attachmentDescription: body.attachmentDescription || null,
      attachmentStripeLink: body.attachmentStripeLink || null,
      attachmentChinaQr: body.attachmentChinaQr || null,
    })
    .where(eq(schema.posts.slug, normalizedSlug))
    .run();

  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath(`/blog/${normalizedSlug}`);
  revalidatePath('/feed.xml');

  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const { slug } = await params;
  const normalizedSlug = normalizeSlug(slug);
  db.delete(schema.posts).where(eq(schema.posts.slug, normalizedSlug)).run();

  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath(`/blog/${normalizedSlug}`);

  return NextResponse.json({ success: true });
}
