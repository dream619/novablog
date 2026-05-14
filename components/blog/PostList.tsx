import type { BlogPost } from '@/lib/content';

import { PostCard } from './PostCard';

interface PostListProps {
  posts: BlogPost[];
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return (
      <div className="section-frame py-20 text-center text-text-tertiary">
        <p className="text-lg text-text-primary">还没有文章</p>
        <p className="mt-2 text-sm">稍后再来看看，新的内容会继续补充进来。</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </div>
  );
}
