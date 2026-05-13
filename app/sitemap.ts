import { getPublishedPosts } from '@/lib/content';
import { siteConfig } from '@/config/site';

export default async function sitemap() {
  const posts = getPublishedPosts();
  const blogPosts = posts.map((post) => ({
    url: `${siteConfig.url}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    { url: siteConfig.url, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 1 },
    { url: `${siteConfig.url}/blog`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${siteConfig.url}/about`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.5 },
    ...blogPosts,
  ];
}
