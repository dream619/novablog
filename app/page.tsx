import { getHomeData } from '@/lib/content';
import { PostCard } from '@/components/blog/PostCard';
import { siteConfig } from '@/config/site';
import type { PostWithAttachment } from '@/lib/content';

export default function HomePage() {
  const { featured, recent } = getHomeData();

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <section className="mb-16">
        <h1 className="text-display text-text-primary">{siteConfig.title}</h1>
        <p className="mt-4 text-lg text-text-secondary max-w-2xl">
          {siteConfig.description}
        </p>
      </section>

      {featured.length > 0 && (
        <section className="mb-16">
          <h2 className="text-heading-2 text-text-primary mb-6">精选文章</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {featured.map((post) => (
              <PostCard key={post.slug} post={post as PostWithAttachment} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-heading-2 text-text-primary mb-6">最新文章</h2>
        <div className="grid gap-6">
          {recent.map((post) => (
            <PostCard key={post.slug} post={post as PostWithAttachment} />
          ))}
        </div>
      </section>
    </div>
  );
}
