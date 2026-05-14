'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

import { PostEditor, type PostFormData } from '@/components/admin/PostEditor';

interface ApiPostResponse {
  title: string | null;
  slug: string | null;
  tags: string[];
  summary?: string | null;
  bodyMarkdown?: string | null;
  published: number | boolean;
  featured: number | boolean;
  coverImage?: string | null;
  attachmentFileName?: string | null;
  attachmentFilePath?: string | null;
  attachmentCurrency?: string | null;
  attachmentDescription?: string | null;
  attachmentStripeLink?: string | null;
  attachmentChinaQr?: string | null;
  attachmentFileSize?: number | null;
  attachmentPrice?: number | null;
}

function safeText(value: string | null | undefined) {
  return value ?? '';
}

export default function EditPostPage() {
  const params = useParams<{ slug: string }>();
  const [data, setData] = useState<PostFormData | null>(null);

  useEffect(() => {
    fetch(`/api/admin/posts/${encodeURIComponent(params.slug)}`)
      .then((response) => response.json())
      .then((post: ApiPostResponse) => setData({
        title: safeText(post.title),
        slug: safeText(post.slug),
        summary: safeText(post.summary),
        bodyMarkdown: safeText(post.bodyMarkdown),
        tags: Array.isArray(post.tags) ? post.tags.join(', ') : '',
        published: Boolean(post.published),
        featured: Boolean(post.featured),
        coverImage: safeText(post.coverImage),
        attachmentFileName: safeText(post.attachmentFileName),
        attachmentFilePath: safeText(post.attachmentFilePath),
        attachmentFileSize: post.attachmentFileSize?.toString() || '',
        attachmentPrice: post.attachmentPrice?.toString() || '',
        attachmentCurrency: safeText(post.attachmentCurrency) || 'CNY',
        attachmentDescription: safeText(post.attachmentDescription),
        attachmentStripeLink: safeText(post.attachmentStripeLink),
        attachmentChinaQr: safeText(post.attachmentChinaQr),
      }));
  }, [params.slug]);

  if (!data) {
    return <div className="text-text-tertiary">加载中...</div>;
  }

  return (
    <div>
      <h1 className="mb-6 text-heading-2 text-text-primary">编辑文章</h1>
      <PostEditor initialData={data} isEditing slug={params.slug} />
    </div>
  );
}
