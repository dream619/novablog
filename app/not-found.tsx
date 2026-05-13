import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <h1 className="text-6xl font-bold text-text-tertiary mb-4">404</h1>
      <p className="text-lg text-text-secondary mb-8">页面不存在</p>
      <Link href="/" className="px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover">
        返回首页
      </Link>
    </div>
  );
}
