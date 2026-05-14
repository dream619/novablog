import { cookies, headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { ulid } from 'ulid';

import { trackPageView } from '@/lib/analytics';

interface TrackPayload {
  path?: string;
  pageType?: 'page' | 'post';
  postSlug?: string;
  postTitle?: string;
}

function getClientIp(headerValue: string | null) {
  if (!headerValue) {
    return null;
  }

  return headerValue.split(',')[0]?.trim() || null;
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as TrackPayload;
  const path = body.path?.trim();

  if (!path) {
    return NextResponse.json({ error: 'Missing path' }, { status: 400 });
  }

  const cookieStore = await cookies();
  const existingVisitorId = cookieStore.get('nb_visitor_id')?.value;
  const visitorId = existingVisitorId || ulid();
  const headerStore = await headers();

  await trackPageView({
    visitorId,
    path,
    pageType: body.pageType === 'post' ? 'post' : 'page',
    postSlug: body.postSlug,
    postTitle: body.postTitle,
    referer: headerStore.get('referer'),
    userAgent: headerStore.get('user-agent'),
    ip: getClientIp(headerStore.get('x-forwarded-for') || headerStore.get('x-real-ip')),
  });

  const response = NextResponse.json({ success: true });

  if (!existingVisitorId) {
    response.cookies.set('nb_visitor_id', visitorId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
    });
  }

  return response;
}
