'use client';

import { MoonStar, SunMedium } from 'lucide-react';

import { useThemePreference } from '@/app/providers';

export function ThemeToggle() {
  const { mounted, theme, toggleTheme } = useThemePreference();

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="切换主题"
        className="inline-flex min-w-[88px] items-center gap-2 rounded-full border border-surface-border bg-[rgba(255,255,255,0.54)] px-3 py-2 text-sm font-medium text-text-primary opacity-80"
      >
        <span className="h-4 w-4" />
        <span>主题</span>
      </button>
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-[rgba(255,255,255,0.54)] px-3 py-2 text-sm font-medium text-text-primary transition-all hover:bg-[rgba(255,255,255,0.74)]"
      aria-label="切换主题"
    >
      {isDark ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
      <span>{isDark ? '浅色' : '深色'}</span>
    </button>
  );
}
