import type { Metadata } from 'next';

import { PostContent } from '@/components/blog/PostContent';
import { getAboutPage } from '@/lib/content';

export const metadata: Metadata = { title: '关于' };

export default async function AboutPage() {
  const page = await getAboutPage();

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 text-heading-1 text-text-primary">{page.title}</h1>
      <PostContent markdown={page.content} />
    </div>
  );
}
