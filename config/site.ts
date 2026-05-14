export const siteConfig = {
  name: 'DevBlog',
  title: '独立开发者的技术博客',
  description: '分享独立开发中的技术实践、工具和思考',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  author: '开发者',
  links: {
    github: 'https://github.com/yourname',
    twitter: 'https://twitter.com/yourname',
    email: 'your@email.com',
  },
  nav: [
    { label: '首页', href: '/' },
    { label: '博客', href: '/blog' },
    { label: '关于', href: '/about' },
  ],
};

export interface SiteConfig {
  name: string;
  title: string;
  description: string;
  url: string;
  author: string;
  links: {
    github?: string;
    twitter?: string;
    email?: string;
  };
  nav: Array<{ label: string; href: string }>;
}

export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const { getDb, schema } = await import('@/db');
    const { eq } = await import('drizzle-orm');
    const db = getDb();
    const rows = await db.select().from(schema.settings).all();
    const map: Record<string, string> = {};
    rows.forEach(r => { map[r.key] = r.value; });

    return {
      name: map.site_name || siteConfig.name,
      title: map.site_title || siteConfig.title,
      description: map.site_description || siteConfig.description,
      url: map.site_url || siteConfig.url,
      author: map.site_author || siteConfig.author,
      links: {
        github: map.links_github || siteConfig.links.github,
        twitter: map.links_twitter || siteConfig.links.twitter,
        email: map.links_email || siteConfig.links.email,
      },
      nav: map.nav_items ? JSON.parse(map.nav_items) : siteConfig.nav,
    };
  } catch {
    return siteConfig;
  }
}
