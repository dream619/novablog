import { getPaginatedPosts } from '@/lib/content';
import { PostList } from '@/components/blog/PostList';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '博客',
  description: '所有文章列表',
};

export default function BlogPage() {
  const { posts, totalPages, total } = getPaginatedPosts(1);

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-heading-1 text-text-primary mb-2">博客</h1>
      <p className="text-text-secondary mb-8">共 {total} 篇文章</p>
      <PostList posts={posts} />

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <a
              key={i}
              href={`/blog?page=${i + 1}`}
              className="px-3 py-1 rounded-[var(--radius-sm)] border border-surface-border text-sm hover:bg-surface-hover"
            >
              {i + 1}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
