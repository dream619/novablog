export const siteConfig = {
  name: 'NovaBlog',
  title: '独立开发者的技术博客',
  description: '分享独立开发中的技术实践、工具发布和产品思考。',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  author: 'NovaBlog',
  background: {
    useDefault: false,
    mediaUrl: '/videos/site-background.mp4',
  },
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

export type SiteConfig = typeof siteConfig;
