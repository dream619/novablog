'use client';

import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface MobileNavProps {
  nav: Array<{
    label: string;
    href: string;
  }>;
}

export function MobileNav({ nav }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center justify-center rounded-full border border-surface-border bg-[rgba(255,255,255,0.54)] p-2 text-text-primary transition-all hover:bg-[rgba(255,255,255,0.74)]"
        aria-label="菜单"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/10 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <nav className="glass-panel fixed right-4 top-20 z-50 w-56 rounded-[28px] p-4 shadow-[var(--shadow-soft)]">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-3 py-3 text-sm font-medium text-text-secondary transition-all hover:bg-[rgba(255,255,255,0.6)] hover:text-text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </>
  );
}
