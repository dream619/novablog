import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

import type { BlogPost } from '@/lib/content';

import { PostMeta } from './PostMeta';

interface PostCardProps {
  post: BlogPost;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="glass-card group rounded-[30px] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(15,118,110,0.28)] hover:shadow-[0_22px_48px_rgba(21,34,37,0.09)] md:p-7">
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="editorial-kicker mb-3 dark:text-text-secondary">{post.tags[0] || 'Blog entry'}</p>
            <h2 className="max-w-2xl text-[1.8rem] leading-[1.1] text-text-primary transition-colors group-hover:text-accent">
              {post.title}
            </h2>
          </div>
          <span className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-surface-border bg-[rgba(255,255,255,0.46)] text-text-secondary transition-all group-hover:border-accent/30 group-hover:text-accent">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <p className="max-w-2xl text-sm leading-7 text-text-secondary md:text-[15px]">{post.summary}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-surface-border pt-5">
          <PostMeta date={post.date} readingTime={post.readingTime} tags={post.tags} viewCount={post.viewCount} />
          {post.attachment ? (
            <span className="rounded-full border border-[rgba(15,118,110,0.2)] bg-[rgba(15,118,110,0.08)] px-3 py-1 text-xs font-semibold tracking-[0.14em] text-accent">
              PAID
            </span>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
