import Link from 'next/link';
import type { Metadata } from 'next';

import { PostList } from '@/components/blog/PostList';
import { getPaginatedPosts } from '@/lib/content';

export const metadata: Metadata = {
  title: '博客',
  description: '所有文章列表',
};

interface BlogPageProps {
  searchParams?: Promise<{
    page?: string;
  }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = (await searchParams) || {};
  const page = Number.parseInt(params.page || '1', 10);
  const { posts, totalPages, total, page: currentPage } = await getPaginatedPosts(page);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-6 md:py-10">
      <section className="section-frame mb-8 md:mb-10">
        <p className="editorial-kicker mb-3">Archive</p>
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_220px] md:items-end">
          <div>
            <h1 className="text-[clamp(2.6rem,6vw,4.4rem)] leading-[0.96] text-text-primary">博客归档</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-text-secondary md:text-base">
              这里收录所有公开文章，包含产品发布、工具总结、独立开发过程与设计实现记录。
            </p>
          </div>
          <div className="glass-card rounded-[26px] px-5 py-4">
            <p className="editorial-kicker mb-2">Published</p>
            <p className="text-4xl font-semibold text-text-primary">{total}</p>
          </div>
        </div>
      </section>

      <PostList posts={posts} />

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, index) => {
            const targetPage = index + 1;
            const isActive = currentPage === targetPage;

            return (
              <Link
                key={targetPage}
                href={targetPage === 1 ? '/blog' : `/blog?page=${targetPage}`}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-surface-border bg-[rgba(255,255,255,0.5)] text-text-secondary hover:bg-[rgba(255,255,255,0.8)] hover:text-text-primary'
                }`}
              >
                {targetPage}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
