import Link from 'next/link';

const navItems = [
  { label: '📊 仪表盘', href: '/admin/dashboard' },
  { label: '✏️ 文章管理', href: '/admin/posts' },
  { label: '⚙️ 站点设置', href: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-surface-border bg-bg-secondary p-6 hidden md:block">
        <h2 className="text-sm font-semibold text-text-tertiary uppercase tracking-wider mb-6">管理后台</h2>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}
              className="block px-3 py-2 rounded-[var(--radius-sm)] text-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary">
              {item.label}
            </Link>
          ))}
          <div className="border-t border-surface-border my-4" />
          <a href="/"
            className="block px-3 py-2 rounded-[var(--radius-sm)] text-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary">
            🏠 返回前台
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}
