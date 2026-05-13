import { PostCard } from './PostCard';
import type { PostWithAttachment } from '@/lib/content';

interface PostListProps {
  posts: PostWithAttachment[];
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-20 text-text-tertiary">
        <p className="text-lg">还没有文章</p>
        <p className="text-sm mt-2">敬请期待</p>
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
