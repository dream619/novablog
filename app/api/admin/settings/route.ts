import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

import { getDb, schema } from '@/db';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const rows = db.select().from(schema.settings).all();
  const config: Record<string, string> = {};

  rows.forEach((row) => {
    config[row.key] = row.value;
  });

  return NextResponse.json(config);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const body = (await req.json()) as Record<string, string>;

  for (const [key, value] of Object.entries(body)) {
    const existing = db.select().from(schema.settings).where(eq(schema.settings.key, key)).get();
    if (existing) {
      db.update(schema.settings).set({ value }).where(eq(schema.settings.key, key)).run();
    } else {
      db.insert(schema.settings).values({ key, value }).run();
    }
  }

  revalidatePath('/', 'layout');

  return NextResponse.json({ success: true });
}
