import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-surface-border bg-bg-secondary p-6 hidden md:block">
        <h2 className="text-sm font-semibold text-text-tertiary uppercase tracking-wider mb-6">管理后台</h2>
        <nav className="space-y-2">
          <Link href="/admin/posts" className="block px-3 py-2 rounded-[var(--radius-sm)] text-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary">
            文章管理
          </Link>
          <a href="/" className="block px-3 py-2 rounded-[var(--radius-sm)] text-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary">
            返回前台
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
