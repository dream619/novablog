import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="mb-4 text-6xl font-bold text-text-tertiary">404</h1>
      <p className="mb-8 text-lg text-text-secondary">页面不存在</p>
      <Link
        href="/"
        className="rounded-[var(--radius-md)] bg-accent px-6 py-2.5 font-medium text-white hover:bg-accent-hover"
      >
        返回首页
      </Link>
    </div>
  );
}
