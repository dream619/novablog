'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface AdminPostRow {
  slug: string;
  title: string;
  tags: string[];
  published: number;
  viewCount: number;
  createdAt: string;
  attachmentFileName: string | null;
}

interface AdminPostResponse {
  posts: AdminPostRow[];
}

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<AdminPostRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchPosts = async (query = '', updateLoading = true) => {
    if (updateLoading) {
      setLoading(true);
    }

    try {
      const response = await fetch(`/api/admin/posts?search=${encodeURIComponent(query)}`);
      const data = (await response.json()) as AdminPostResponse;
      setPosts(data.posts);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (slug: string, title: string) => {
    if (!window.confirm(`确定要删除「${title}」吗？此操作不可撤销。`)) {
      return;
    }

    setDeleting(slug);
    try {
      const res = await fetch(`/api/admin/posts/${encodeURIComponent(slug)}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        window.alert(`删除失败：${err.error || '未知错误'}`);
        return;
      }

      setPosts((prev) => prev.filter((post) => post.slug !== slug));
    } catch {
      window.alert('删除失败，请检查网络连接。');
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    void fetchPosts('', false);
  }, []);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-heading-2 text-text-primary">文章管理</h1>
        <Link
          href="/admin/posts/new"
          className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white transition hover:bg-accent-hover"
        >
          + 新建文章
        </Link>
      </div>

      <input
        placeholder="搜索文章..."
        value={search}
        onChange={(event) => {
          const value = event.target.value;
          setSearch(value);
          void fetchPosts(value);
        }}
        className="mb-4 w-full rounded-full border border-surface-border bg-white/80 px-4 py-2 text-sm text-[#172126] placeholder:text-text-tertiary backdrop-blur-md transition focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/10 dark:bg-white/10 dark:text-[#edf2ef]"
      />

      {loading ? (
        <div className="py-20 text-center text-text-tertiary">加载中...</div>
      ) : posts.length === 0 ? (
        <div className="py-20 text-center text-text-tertiary">
          <p>暂无文章</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden rounded-[var(--radius-lg)]">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-surface-border text-sm text-text-tertiary dark:text-text-secondary">
                <th className="py-3 pl-5 pr-4 font-medium">标题</th>
                <th className="py-3 pr-4 font-medium">日期</th>
                <th className="py-3 pr-4 font-medium">标签</th>
                <th className="py-3 pr-4 font-medium">浏览</th>
                <th className="py-3 pr-4 font-medium">状态</th>
                <th className="py-3 pr-4 font-medium">附件</th>
                <th className="py-3 pr-5 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post, idx) => (
                <tr
                  key={post.slug}
                  className={`border-b border-surface-border text-sm transition hover:bg-surface-hover ${
                    idx === posts.length - 1 ? 'border-b-0' : ''
                  }`}
                >
                  <td className="py-3 pl-5 pr-4 font-medium text-text-primary">{post.title}</td>
                  <td className="py-3 pr-4 text-text-secondary">
                    {new Date(post.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="py-3 pr-4 text-text-secondary">{post.tags.join(', ')}</td>
                  <td className="py-3 pr-4 text-text-secondary">{post.viewCount ?? 0}</td>
                  <td className="py-3 pr-4">
                    {post.published ? (
                      <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
                        已发布
                      </span>
                    ) : (
                      <span className="rounded-full bg-surface-border/30 px-2.5 py-0.5 text-xs text-text-tertiary dark:bg-white/8 dark:text-text-secondary">
                        草稿
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {post.attachmentFileName ? (
                      <span className="text-accent">{post.attachmentFileName}</span>
                    ) : (
                      <span className="text-text-tertiary">-</span>
                    )}
                  </td>
                  <td className="py-3 pr-5">
                    <div className="flex flex-wrap gap-3">
                      <Link
                        href={`/admin/posts/${encodeURIComponent(post.slug)}`}
                        className="rounded-full border border-surface-border px-3 py-1 text-xs text-text-secondary transition hover:bg-surface-hover hover:text-text-primary"
                      >
                        查看
                      </Link>
                      <Link
                        href={`/admin/posts/${encodeURIComponent(post.slug)}/edit`}
                        className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent transition hover:bg-accent/20"
                      >
                        编辑
                      </Link>
                      <Link
                        href={`/blog/${encodeURIComponent(post.slug)}`}
                        target="_blank"
                        className="rounded-full px-3 py-1 text-xs text-text-tertiary transition hover:text-text-primary"
                      >
                        预览
                      </Link>
                      <button
                        onClick={() => void handleDelete(post.slug, post.title)}
                        disabled={deleting === post.slug}
                        className="rounded-full px-3 py-1 text-xs text-danger transition hover:bg-danger/10 disabled:opacity-40"
                      >
                        {deleting === post.slug ? '删除中...' : '删除'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
