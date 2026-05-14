import './globals.css';

import { Manrope, Source_Serif_4 } from 'next/font/google';

import { PageViewTracker } from '@/components/analytics/PageViewTracker';
import { Footer } from '@/components/layout/Footer';
import { FloatingMusicPlayer } from '@/components/layout/FloatingMusicPlayer';
import { Header } from '@/components/layout/Header';
import { RouteProgress } from '@/components/layout/RouteProgress';
import { SiteBackground } from '@/components/layout/SiteBackground';
import { getSiteConfig } from '@/lib/config-loader';

import { Providers } from './providers';

const sans = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
});

const serif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-serif',
});

export async function generateMetadata() {
  const config = await getSiteConfig();
  return {
    title: { default: config.title, template: `%s | ${config.name}` },
    description: config.description,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getSiteConfig();
  const backgroundMedia = config.background.useDefault
    ? '/images/backgrounds/editorial-paper.svg'
    : config.background.mediaUrl || '/images/backgrounds/editorial-paper.svg';

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{
          __html: `(function(){try{var e=localStorage.getItem('theme');if(e==='dark'||e==='light'){document.documentElement.classList.toggle('dark',e==='dark');return}document.documentElement.classList.toggle('dark',window.matchMedia('(prefers-color-scheme:dark)').matches)}catch(f){document.documentElement.classList.add('dark')}})()`,
        }} />
      </head>
      <body className={`${sans.variable} ${serif.variable}`}>
        <Providers>
          <div className="site-shell flex min-h-screen flex-col">
            <SiteBackground mediaUrl={backgroundMedia} />
            <PageViewTracker />
            <RouteProgress />
            <Header config={config} />
            <main className="flex-1">{children}</main>
            <Footer config={config} />
            <FloatingMusicPlayer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
