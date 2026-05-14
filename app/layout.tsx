import { getSiteConfig } from '@/config/site';
import { Providers } from './providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

export async function generateMetadata() {
  const config = await getSiteConfig();
  return {
    title: { default: config.title, template: `%s | ${config.name}` },
    description: config.description,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getSiteConfig();
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <Providers attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
