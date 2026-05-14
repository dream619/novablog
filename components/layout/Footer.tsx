import Link from 'next/link';

import type { SiteConfig } from '@/config/site';

interface FooterProps {
  config: SiteConfig;
}

export function Footer({ config }: FooterProps) {
  return (
    <footer className="px-5 pb-8 pt-12 md:px-6">
      <div className="glass-panel mx-auto flex max-w-6xl flex-col gap-8 rounded-[32px] px-6 py-6 md:flex-row md:items-end md:justify-between md:px-8">
        <div className="max-w-xl">
          <p className="editorial-kicker mb-3">Closing note</p>
          <p className="text-2xl leading-tight text-text-primary">持续记录产品、代码与独立开发过程。</p>
          <p className="mt-3 text-sm leading-7 text-text-secondary">
            这个站点保持轻量，但在阅读体验、层次和节奏上尽量像一份长期更新的个人刊物。
          </p>
        </div>

        <div className="flex flex-col gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4 text-text-secondary">
            <Link href="/admin/login" className="hover:text-text-primary">
              管理
            </Link>
            {config.links.github && (
              <a href={config.links.github} target="_blank" rel="noopener noreferrer" className="hover:text-text-primary">
                GitHub
              </a>
            )}
            {config.links.twitter && (
              <a
                href={config.links.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-text-primary"
              >
                Twitter
              </a>
            )}
          </div>
          <p className="text-text-tertiary">&copy; {new Date().getFullYear()} {config.name}</p>
        </div>
      </div>
    </footer>
  );
}
