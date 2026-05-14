import { NextRequest, NextResponse } from 'next/server';
import { getDb, schema } from '@/db';
import { auth } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const rows = await db.select().from(schema.settings).all();
  const config: Record<string, string> = {};
  rows.forEach(r => { config[r.key] = r.value; });
  return NextResponse.json(config);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const body = await req.json() as Record<string, string>;

  for (const [key, value] of Object.entries(body)) {
    const existing = await db.select().from(schema.settings).where(eq(schema.settings.key, key)).get();
    if (existing) {
      await db.update(schema.settings).set({ value }).where(eq(schema.settings.key, key)).run();
    } else {
      await db.insert(schema.settings).values({ key, value }).run();
    }
  }

  return NextResponse.json({ success: true });
}
