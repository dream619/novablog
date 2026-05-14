'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PostEditor } from '@/components/admin/PostEditor';

export default function EditPostPage() {
  const params = useParams<{ slug: string }>();
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`/api/admin/posts/${params.slug}`)
      .then(r => r.json())
      .then(d => setData({
        ...d,
        tags: Array.isArray(d.tags) ? d.tags.join(', ') : '',
        published: Boolean(d.published),
        featured: Boolean(d.featured),
        attachmentPrice: d.attachmentPrice?.toString() || '',
      }));
  }, [params.slug]);

  if (!data) return <div className="text-text-tertiary">加载中...</div>;

  return (
    <div>
      <h1 className="text-heading-2 text-text-primary mb-6">编辑文章</h1>
      <PostEditor initialData={data} isEditing slug={params.slug} />
    </div>
  );
}
