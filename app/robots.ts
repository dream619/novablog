import { getSiteConfig } from '@/lib/config-loader';

export default async function robots() {
  const config = await getSiteConfig();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/admin/',
    },
    sitemap: `${config.url}/sitemap.xml`,
  };
}
