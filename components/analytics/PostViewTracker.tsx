'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

async function sendPostView(payload: { path: string; postSlug: string; postTitle: string }) {
  try {
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        path: payload.path,
        pageType: 'post',
        postSlug: payload.postSlug,
        postTitle: payload.postTitle,
      }),
      keepalive: true,
    });
  } catch {
    // Ignore tracking failures so they never affect reading.
  }
}

interface PostViewTrackerProps {
  slug: string;
  title: string;
}

export function PostViewTracker({ slug, title }: PostViewTrackerProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || typeof window === 'undefined') {
      return;
    }

    const storageKey = `nb:post-view:${slug}`;
    if (window.sessionStorage.getItem(storageKey)) {
      return;
    }

    window.sessionStorage.setItem(storageKey, '1');
    void sendPostView({
      path: pathname,
      postSlug: slug,
      postTitle: title,
    });
  }, [pathname, slug, title]);

  return null;
}
