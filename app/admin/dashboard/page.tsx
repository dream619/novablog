'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });

  useEffect(() => {
    fetch('/api/admin/posts')
      .then(r => r.json())
      .then(d => {
        setStats({
          total: d.total,
          published: d.posts.filter((p: any) => p.published).length,
          drafts: d.posts.filter((p: any) => !p.published).length,
        });
      });
  }, []);

  return (
    <div>
      <h1 className="text-heading-2 text-text-primary mb-6">仪表盘</h1>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="rounded-[var(--radius-lg)] border border-surface-border bg-surface p-6">
          <p className="text-sm text-text-tertiary">文章总数</p>
          <p className="text-3xl font-bold text-text-primary mt-2">{stats.total}</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-surface-border bg-surface p-6">
          <p className="text-sm text-text-tertiary">已发布</p>
          <p className="text-3xl font-bold text-success mt-2">{stats.published}</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-surface-border bg-surface p-6">
          <p className="text-sm text-text-tertiary">草稿</p>
          <p className="text-3xl font-bold text-warning mt-2">{stats.drafts}</p>
        </div>
      </div>

      <div className="flex gap-4">
        <Link href="/admin/posts/new"
          className="px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover">
          + 写新文章
        </Link>
        <Link href="/admin/settings"
          className="px-6 py-2.5 rounded-[var(--radius-md)] border border-surface-border text-text-primary hover:bg-surface-hover">
          ⚙️ 站点设置
        </Link>
      </div>
    </div>
  );
}
