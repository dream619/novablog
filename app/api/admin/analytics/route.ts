import { NextResponse } from 'next/server';

import { getAnalyticsOverview } from '@/lib/analytics';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const overview = await getAnalyticsOverview();
  return NextResponse.json(overview);
}
