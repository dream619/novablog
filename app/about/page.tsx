import { getPage } from '@/lib/content';
import { PostContent } from '@/components/blog/PostContent';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: '关于' };

export default function AboutPage() {
  const page = getPage('about');
  if (!page) return <div className="max-w-3xl mx-auto px-6 py-12">页面未找到</div>;

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-heading-1 text-text-primary mb-8">{page.title}</h1>
      <PostContent code={page.body.code} />
    </div>
  );
}
