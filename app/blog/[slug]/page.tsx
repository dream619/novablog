import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

import { PostViewTracker } from '@/components/analytics/PostViewTracker';
import { PostAttachment } from '@/components/blog/PostAttachment';
import { PostContent } from '@/components/blog/PostContent';
import { PostMeta } from '@/components/blog/PostMeta';
import { getPost } from '@/lib/content';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

function normalizeSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(normalizeSlug(slug));

  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      type: 'article',
      publishedTime: post.date,
      tags: post.tags,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPost(normalizeSlug(slug));

  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <PostViewTracker slug={post.slug} title={post.title} />
      <header className="mb-8">
        <h1 className="mb-4 text-heading-1 text-text-primary">{post.title}</h1>
        <PostMeta date={post.date} readingTime={post.readingTime} tags={post.tags} viewCount={post.viewCount} />
      </header>

      <PostContent markdown={post.bodyMarkdown} />

      {post.attachment && (
        <div className="mt-12 border-t border-surface-border pt-8">
          <PostAttachment attachment={post.attachment} slug={post.slug} />
        </div>
      )}
    </article>
  );
}
