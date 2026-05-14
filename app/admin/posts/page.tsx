'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Post {
  slug: string;
  title: string;
  tags: string[];
  published: number;
  createdAt: string;
  attachmentFileName: string | null;
}

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPosts = (q = '') => {
    setLoading(true);
    fetch(`/api/admin/posts?search=${encodeURIComponent(q)}`)
      .then(r => r.json())
      .then(d => { setPosts(d.posts); setLoading(false); });
  };

  useEffect(() => { fetchPosts(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-heading-2 text-text-primary">文章管理</h1>
        <Link href="/admin/posts/new"
          className="px-4 py-2 rounded-[var(--radius-md)] bg-accent text-white text-sm font-medium hover:bg-accent-hover">
          + 新建文章
        </Link>
      </div>

      <input
        placeholder="搜索文章..."
        value={search}
        onChange={e => { setSearch(e.target.value); fetchPosts(e.target.value); }}
        className="w-full mb-4 px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary"
      />

      {loading ? (
        <div className="text-center py-20 text-text-tertiary">加载中...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-text-tertiary">
          <p>暂无文章</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-surface-border text-sm text-text-tertiary">
                <th className="py-3 pr-4">标题</th>
                <th className="py-3 pr-4">日期</th>
                <th className="py-3 pr-4">标签</th>
                <th className="py-3 pr-4">状态</th>
                <th className="py-3 pr-4">附件</th>
                <th className="py-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.slug} className="border-b border-surface-border text-sm">
                  <td className="py-3 pr-4 text-text-primary font-medium">{post.title}</td>
                  <td className="py-3 pr-4 text-text-secondary">
                    {new Date(post.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="py-3 pr-4 text-text-secondary">{post.tags?.join(', ')}</td>
                  <td className="py-3 pr-4">
                    {post.published ? (
                      <span className="text-success">已发布</span>
                    ) : (
                      <span className="text-text-tertiary">草稿</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {post.attachmentFileName ? (
                      <span className="text-accent">{post.attachmentFileName}</span>
                    ) : '—'}
                  </td>
                  <td className="py-3 flex gap-2">
                    <Link href={`/admin/posts/${post.slug}/edit`}
                      className="text-accent hover:underline text-sm">编辑</Link>
                    <Link href={`/blog/${post.slug}`} target="_blank"
                      className="text-text-tertiary hover:text-text-primary text-sm">预览</Link>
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
