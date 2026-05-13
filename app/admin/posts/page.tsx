import { getPublishedPosts } from '@/lib/content';
import Link from 'next/link';

export default function AdminPostsPage() {
  const posts = getPublishedPosts();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-heading-2 text-text-primary">文章管理</h1>
      </div>

      {posts.length === 0 ? (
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
                <th className="py-3 pr-4">附件</th>
                <th className="py-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.slug} className="border-b border-surface-border text-sm">
                  <td className="py-3 pr-4 text-text-primary font-medium">{post.title}</td>
                  <td className="py-3 pr-4 text-text-secondary">{new Date(post.date).toLocaleDateString('zh-CN')}</td>
                  <td className="py-3 pr-4 text-text-secondary">{post.tags?.join(', ')}</td>
                  <td className="py-3 pr-4">
                    {post.attachment ? (
                      <span className="text-accent">{post.attachment.fileName}</span>
                    ) : (
                      <span className="text-text-tertiary">—</span>
                    )}
                  </td>
                  <td className="py-3">
                    <Link href={`/admin/posts/${post.slug}`} className="text-accent hover:underline">编辑</Link>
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
