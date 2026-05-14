'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const TRACKED_PUBLIC_PATHS = new Set(['/', '/blog', '/about']);

function shouldTrackPath(pathname: string) {
  return TRACKED_PUBLIC_PATHS.has(pathname);
}

async function sendPageView(payload: { path: string; pageType: 'page' | 'post'; postSlug?: string; postTitle?: string }) {
  try {
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // Ignore tracking failures so they never affect navigation.
  }
}

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || !shouldTrackPath(pathname) || typeof window === 'undefined') {
      return;
    }

    const storageKey = `nb:page-view:${pathname}`;
    if (window.sessionStorage.getItem(storageKey)) {
      return;
    }

    window.sessionStorage.setItem(storageKey, '1');
    void sendPageView({
      path: pathname,
      pageType: 'page',
    });
  }, [pathname]);

  return null;
}
