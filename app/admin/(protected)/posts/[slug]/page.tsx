import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getAnyPost } from '@/lib/content';

function normalizeSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export default async function AdminPostDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getAnyPost(normalizeSlug(slug));

  if (!post) {
    notFound();
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-heading-2 text-text-primary">文章详情</h1>
        <div className="flex gap-3">
          <Link
            href={`/admin/posts/${encodeURIComponent(post.slug)}/edit`}
            className="rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent transition hover:bg-accent/20"
          >
            编辑文章
          </Link>
          <Link
            href={`/blog/${encodeURIComponent(post.slug)}`}
            target="_blank"
            className="rounded-full border border-surface-border px-4 py-1.5 text-sm text-text-secondary transition hover:bg-surface-hover hover:text-text-primary"
          >
            前台预览
          </Link>
        </div>
      </div>

      <div className="glass-card space-y-4 rounded-[var(--radius-lg)] p-6">
        <Field label="Slug" value={post.slug} />
        <Field label="标题" value={post.title} />
        <Field label="摘要" value={post.summary} />
        <Field label="创建时间" value={new Date(post.createdAt).toLocaleString('zh-CN')} />
        <Field label="标签" value={post.tags.join(', ') || '—'} />
        <Field label="状态" value={post.published ? '已发布' : '草稿'} />
        <Field label="阅读时长" value={`${post.readingTime} 分钟`} />

        <div className="border-t border-surface-border pt-4">
          <h3 className="mb-3 text-sm font-semibold text-text-primary">附件信息</h3>
          {post.attachment ? (
            <div className="space-y-2">
              <Field label="文件名" value={post.attachment.fileName} />
              <Field label="文件路径" value={post.attachment.filePath} />
              <Field label="文件大小" value={`${post.attachment.fileSize} bytes`} />
              <Field
                label="价格"
                value={`${post.attachment.currency} ${post.attachment.price.toFixed(2)}`}
              />
              <Field label="描述" value={post.attachment.description || '—'} />
            </div>
          ) : (
            <p className="text-sm text-text-tertiary">该文章没有附件</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="mb-1 block text-sm text-text-secondary">{label}</label>
      <p className="rounded-[var(--radius-sm)] border border-surface-border bg-white/80 px-3 py-2 text-sm text-[#172126] backdrop-blur-md dark:bg-white/10 dark:text-[#edf2ef]">
        {value}
      </p>
    </div>
  );
}
