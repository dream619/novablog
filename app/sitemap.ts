import { getSiteConfig } from '@/lib/config-loader';
import { getPublishedPosts } from '@/lib/content';

export default async function sitemap() {
  const [posts, config] = await Promise.all([getPublishedPosts(), getSiteConfig()]);
  const blogPosts = posts.map((post) => ({
    url: `${config.url}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: config.url,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 1,
    },
    {
      url: `${config.url}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${config.url}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    ...blogPosts,
  ];
}
