import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { PostCard } from '@/components/blog/PostCard';
import { InteractiveHero } from '@/components/home/InteractiveHero';
import { getSiteConfig, getHomeConfig } from '@/lib/config-loader';
import { getHomeData, getPublishedPosts } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [{ featured, recent }, config, allPosts, homeConfig] = await Promise.all([
    getHomeData(),
    getSiteConfig(),
    getPublishedPosts(),
    getHomeConfig(),
  ]);

  const totalTags = new Set(allPosts.flatMap((post) => post.tags)).size;
  const latest = allPosts[0];

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-6 md:py-10">
      <InteractiveHero
        title={config.title}
        description={config.description}
        totalPosts={allPosts.length}
        totalTags={totalTags}
        latestPostTitle={latest?.title}
        latestPostDate={latest?.date}
        kicker={homeConfig.hero.kicker}
        ctaLabel={homeConfig.hero.ctaLabel}
        ctaSecondaryLabel={homeConfig.hero.ctaSecondaryLabel}
        statPostsLabel={homeConfig.hero.statPostsLabel}
        statTagsLabel={homeConfig.hero.statTagsLabel}
        statLatestLabel={homeConfig.hero.statLatestLabel}
        leadCardKicker={homeConfig.hero.leadCardKicker}
        leadCardDesc={homeConfig.hero.leadCardDesc}
        nowWritingKicker={homeConfig.hero.nowWritingKicker}
        nowWritingTopics={homeConfig.hero.nowWritingTopics}
        readerExpKicker={homeConfig.hero.readerExpKicker}
        readerExpDesc={homeConfig.hero.readerExpDesc}
      />

      {featured.length > 0 && (
        <section className="mt-10">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="editorial-kicker mb-2">{homeConfig.featured.kicker}</p>
              <h2 className="text-[2rem] leading-tight text-text-primary">{homeConfig.featured.title}</h2>
            </div>
            <Link
              href="/blog"
              className="hidden items-center gap-2 text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary md:inline-flex"
            >
              {homeConfig.featured.cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            {featured.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_280px]">
        <div>
          <div className="mb-5">
            <p className="editorial-kicker mb-2">{homeConfig.latest.kicker}</p>
            <h2 className="text-[2rem] leading-tight text-text-primary">{homeConfig.latest.title}</h2>
          </div>
          <div className="grid gap-5">
            {recent.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </div>

        <aside className="section-frame h-fit">
          <p className="editorial-kicker mb-3">{homeConfig.sidebar.kicker}</p>
          <h3 className="text-[1.75rem] leading-tight text-text-primary">{homeConfig.sidebar.title}</h3>
          <p className="mt-4 text-sm leading-7 text-text-secondary">
            {homeConfig.sidebar.desc}
          </p>

          <div className="mt-6 space-y-4 border-t border-surface-border pt-5">
            {homeConfig.sidebar.items.map((item) => (
              <div key={item.label}>
                <p className="text-xs uppercase tracking-[0.24em] text-text-tertiary">{item.label}</p>
                <p className="mt-2 text-sm leading-7 text-text-secondary">{item.desc}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}
