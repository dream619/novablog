import { siteConfig } from '@/config/site';

export function Footer() {
  return (
    <footer className="border-t border-surface-border mt-20">
      <div className="max-w-5xl mx-auto py-8 px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-text-tertiary">
          © {new Date().getFullYear()} {siteConfig.name}.
        </p>
        <div className="flex items-center gap-4">
          <a href="/admin/login"
             className="text-sm text-text-tertiary hover:text-text-primary">
            管理
          </a>
          {siteConfig.links.github && (
            <a href={siteConfig.links.github} target="_blank" rel="noopener noreferrer"
               className="text-sm text-text-tertiary hover:text-text-primary">
              GitHub
            </a>
          )}
          {siteConfig.links.twitter && (
            <a href={siteConfig.links.twitter} target="_blank" rel="noopener noreferrer"
               className="text-sm text-text-tertiary hover:text-text-primary">
              Twitter
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
