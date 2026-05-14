import Link from 'next/link';

import type { SiteConfig } from '@/config/site';
import { ThemeToggle } from '@/components/ThemeToggle';

import { MobileNav } from './MobileNav';

interface HeaderProps {
  config: SiteConfig;
}

export function Header({ config }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 px-4 py-4 md:px-6">
      <div className="glass-panel mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-surface-border bg-[rgba(255,255,255,0.38)] text-sm font-semibold text-text-primary backdrop-blur-md">
            DB
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-semibold tracking-[0.18em] text-text-primary">{config.name}</span>
            <span className="text-[11px] uppercase tracking-[0.22em] text-text-tertiary">
              Independent writing archive
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {config.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-text-secondary transition-all hover:bg-[rgba(255,255,255,0.34)] hover:text-text-primary"
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <MobileNav nav={config.nav} />
        </div>
      </div>
    </header>
  );
}
