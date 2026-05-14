'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

function isModifiedEvent(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

function getInternalAnchor(target: EventTarget | null) {
  if (!(target instanceof Element)) {
    return null;
  }

  return target.closest('a[href]') as HTMLAnchorElement | null;
}

function isSameUrl(current: URL, next: URL) {
  return current.pathname === next.pathname && current.search === next.search && current.hash === next.hash;
}

export function RouteProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isNavigating, setIsNavigating] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    const nextUrl = `${pathname}${searchParams?.toString() ? `?${searchParams.toString()}` : ''}`;
    const resolvedUrl = new URL(nextUrl || '/', window.location.origin);

    if (!isSameUrl(currentUrl, resolvedUrl)) {
      return;
    }

    setProgress(100);
    const completeTimer = window.setTimeout(() => {
      setIsNavigating(false);
      setProgress(0);
    }, 220);

    return () => {
      window.clearTimeout(completeTimer);
    };
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!isNavigating) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setProgress((value) => {
        if (value >= 88) {
          return value;
        }

        return value + Math.max(2, (92 - value) * 0.12);
      });
    }, 120);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isNavigating]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || isModifiedEvent(event)) {
        return;
      }

      const anchor = getInternalAnchor(event.target);
      if (!anchor) {
        return;
      }

      if (anchor.target && anchor.target !== '_self') {
        return;
      }

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      const nextUrl = new URL(anchor.href, window.location.origin);
      const currentUrl = new URL(window.location.href);

      if (nextUrl.origin !== currentUrl.origin || isSameUrl(currentUrl, nextUrl)) {
        return;
      }

      setIsNavigating(true);
      setProgress(14);
    };

    const handleHistoryChange = () => {
      setProgress(100);
      window.setTimeout(() => {
        setIsNavigating(false);
        setProgress(0);
      }, 220);
    };

    window.addEventListener('click', handleClick, true);
    window.addEventListener('pageshow', handleHistoryChange);
    window.addEventListener('popstate', handleHistoryChange);

    return () => {
      window.removeEventListener('click', handleClick, true);
      window.removeEventListener('pageshow', handleHistoryChange);
      window.removeEventListener('popstate', handleHistoryChange);
    };
  }, []);

  return (
    <>
      <div
        className={`route-progress ${isNavigating || progress > 0 ? 'route-progress--visible' : ''}`}
        style={{ transform: `scaleX(${Math.min(progress / 100, 1)})` }}
      />
      <div className={`route-progress-pill ${isNavigating ? 'route-progress-pill--visible' : ''}`}>
        页面加载中
      </div>
    </>
  );
}
