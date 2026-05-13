import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { ThemeToggle } from '@/components/ThemeToggle';
import { MobileNav } from './MobileNav';

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-surface-border bg-[var(--bg-primary)]/80 backdrop-blur-md">
      <div className="max-w-5xl mx-auto flex items-center justify-between h-16 px-6">
        <Link href="/" className="text-xl font-bold text-text-primary">
          {siteConfig.name}
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
