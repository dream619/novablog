import { siteConfig } from '@/config/site';

export default async function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/admin/',
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
