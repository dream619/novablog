import { PostMeta } from './PostMeta';
import Link from 'next/link';
import type { PostWithAttachment } from '@/lib/content';

interface PostCardProps {
  post: PostWithAttachment;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="group rounded-[var(--radius-lg)] border border-surface-border bg-surface p-6 transition-all hover:shadow-md hover:border-accent/30">
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-heading-2 text-text-primary group-hover:text-accent transition-colors">
            {post.title}
          </h2>
          {post.attachment && (
            <span className="shrink-0 px-2.5 py-1 text-xs font-medium rounded-full bg-accent/10 text-accent">
              💰 付费
            </span>
          )}
        </div>
        <p className="mt-2 text-text-secondary line-clamp-2">{post.summary}</p>
        <div className="mt-4">
          <PostMeta date={post.date} readingTime={post.readingTime} tags={post.tags} />
        </div>
      </Link>
    </article>
  );
}
