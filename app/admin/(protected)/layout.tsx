import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';

const navItems = [
  { label: '仪表盘', href: '/admin/dashboard' },
  { label: '文章管理', href: '/admin/posts' },
  { label: '站点设置', href: '/admin/settings' },
];

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) {
    redirect('/admin/login');
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-56 border-r border-surface-border bg-surface/70 p-6 md:block md:backdrop-blur-xl">
        <h2 className="mb-6 text-sm font-semibold uppercase tracking-wider text-text-tertiary">
          管理后台
        </h2>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-full px-3 py-2 text-sm text-text-secondary transition hover:bg-surface-hover hover:text-text-primary"
            >
              {item.label}
            </Link>
          ))}
          <div className="my-4 border-t border-surface-border" />
          <Link
            href="/"
            className="block rounded-full px-3 py-2 text-sm text-text-secondary transition hover:bg-surface-hover hover:text-text-primary"
          >
            返回前台
          </Link>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
