import { NextRequest, NextResponse } from 'next/server';
import { getDb, schema } from '@/db';
import { auth } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = getDb();
  const { slug } = await params;
  const post = await db.select().from(schema.posts).where(eq(schema.posts.slug, slug)).get();
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ...post, tags: JSON.parse(post.tags) });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = getDb();
  const { slug } = await params;
  const body = await req.json();

  const existing = await db.select().from(schema.posts).where(eq(schema.posts.slug, slug)).get();
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await db.update(schema.posts)
    .set({
      title: body.title,
      summary: body.summary,
      bodyMdx: body.bodyMdx,
      tags: JSON.stringify(body.tags || []),
      published: body.published ? 1 : 0,
      featured: body.featured ? 1 : 0,
      coverImage: body.coverImage,
      updatedAt: new Date().toISOString(),
      attachmentFileName: body.attachmentFileName,
      attachmentFilePath: body.attachmentFilePath,
      attachmentFileSize: body.attachmentFileSize,
      attachmentPrice: body.attachmentPrice,
      attachmentCurrency: body.attachmentCurrency,
      attachmentDescription: body.attachmentDescription,
      attachmentStripeLink: body.attachmentStripeLink,
      attachmentChinaQr: body.attachmentChinaQr,
    })
    .where(eq(schema.posts.slug, slug))
    .run();

  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = getDb();
  const { slug } = await params;
  await db.delete(schema.posts).where(eq(schema.posts.slug, slug)).run();
  return NextResponse.json({ success: true });
}
