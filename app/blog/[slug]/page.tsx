import { notFound } from 'next/navigation';
import { getPost, getAllPostSlugs } from '@/lib/content';
import { PostMeta } from '@/components/blog/PostMeta';
import { PostContent } from '@/components/blog/PostContent';
import { PostAttachment } from '@/components/blog/PostAttachment';
import type { Metadata } from 'next';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPostSlugs();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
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

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <article className="max-w-3xl mx-auto px-6 py-12">
      <header className="mb-8">
        <h1 className="text-heading-1 text-text-primary mb-4">{post.title}</h1>
        <PostMeta date={post.date} readingTime={post.readingTime} tags={post.tags} />
      </header>

      <PostContent code={post.body.code} />

      {post.attachment && (
        <div className="mt-12 pt-8 border-t border-surface-border">
          <PostAttachment attachment={post.attachment} slug={post.slug} />
        </div>
      )}
    </article>
  );
}
