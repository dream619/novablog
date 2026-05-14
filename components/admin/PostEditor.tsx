'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface PostFormData {
  title: string;
  slug: string;
  summary: string;
  bodyMdx: string;
  tags: string;
  published: boolean;
  featured: boolean;
  coverImage: string;
  // Attachment fields
  attachmentFileName: string;
  attachmentPrice: string;
  attachmentCurrency: string;
  attachmentDescription: string;
  attachmentStripeLink: string;
  attachmentChinaQr: string;
}

interface PostEditorProps {
  initialData?: PostFormData;
  isEditing?: boolean;
  slug?: string;
}

export function PostEditor({ initialData, isEditing, slug }: PostEditorProps) {
  const router = useRouter();
  const [form, setForm] = useState<PostFormData>(initialData || {
    title: '', slug: '', summary: '', bodyMdx: '', tags: '',
    published: false, featured: false, coverImage: '',
    attachmentFileName: '', attachmentPrice: '', attachmentCurrency: 'CNY',
    attachmentDescription: '', attachmentStripeLink: '', attachmentChinaQr: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      published: form.published,
      featured: form.featured,
      attachmentPrice: form.attachmentPrice ? parseFloat(form.attachmentPrice) : null,
    };

    const url = isEditing ? `/api/admin/posts/${slug}` : '/api/admin/posts';
    const method = isEditing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    setSaving(false);
    if (res.ok) {
      router.push('/admin/posts');
      router.refresh();
    } else {
      alert(data.error || '保存失败');
    }
  };

  const update = (field: keyof PostFormData, value: any) => setForm(f => ({ ...f, [field]: value }));

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-text-secondary mb-1">标题 *</label>
          <input value={form.title} onChange={e => update('title', e.target.value)} required
            className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">Slug *</label>
          <input value={form.slug} onChange={e => update('slug', e.target.value)} required disabled={isEditing}
            className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary disabled:opacity-50" />
        </div>
      </div>

      <div>
        <label className="block text-sm text-text-secondary mb-1">摘要</label>
        <textarea value={form.summary} onChange={e => update('summary', e.target.value)} rows={2}
          className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
      </div>

      <div>
        <label className="block text-sm text-text-secondary mb-1">正文 (MDX)</label>
        <textarea value={form.bodyMdx} onChange={e => update('bodyMdx', e.target.value)} rows={15}
          className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary font-mono text-sm" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-text-secondary mb-1">标签（逗号分隔）</label>
          <input value={form.tags} onChange={e => update('tags', e.target.value)}
            className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
        </div>
        <div>
          <label className="block text-sm text-text-secondary mb-1">封面图 URL</label>
          <input value={form.coverImage} onChange={e => update('coverImage', e.target.value)}
            className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
        </div>
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.published} onChange={e => update('published', e.target.checked)}
            className="rounded border-surface-border" />
          <span className="text-sm text-text-primary">已发布</span>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.featured} onChange={e => update('featured', e.target.checked)}
            className="rounded border-surface-border" />
          <span className="text-sm text-text-primary">置顶</span>
        </label>
      </div>

      <details className="border border-surface-border rounded-[var(--radius-md)] p-4">
        <summary className="text-sm font-medium text-text-primary cursor-pointer">附件配置（付费下载）</summary>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <input placeholder="文件名 (Tool.zip)" value={form.attachmentFileName} onChange={e => update('attachmentFileName', e.target.value)}
            className="px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
          <div className="flex gap-2">
            <input type="number" placeholder="价格" value={form.attachmentPrice} onChange={e => update('attachmentPrice', e.target.value)}
              className="flex-1 px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
            <select value={form.attachmentCurrency} onChange={e => update('attachmentCurrency', e.target.value)}
              className="px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary">
              <option value="CNY">¥</option>
              <option value="USD">$</option>
            </select>
          </div>
          <input placeholder="附件描述" value={form.attachmentDescription} onChange={e => update('attachmentDescription', e.target.value)}
            className="px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
          <input placeholder="Stripe Payment Link" value={form.attachmentStripeLink} onChange={e => update('attachmentStripeLink', e.target.value)}
            className="px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
          <input placeholder="国内支付二维码 URL" value={form.attachmentChinaQr} onChange={e => update('attachmentChinaQr', e.target.value)}
            className="px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary col-span-2" />
        </div>
      </details>

      <div className="flex gap-3">
        <button type="submit" disabled={saving}
          className="px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover disabled:opacity-50">
          {saving ? '保存中...' : isEditing ? '更新文章' : '创建文章'}
        </button>
        <button type="button" onClick={() => router.back()}
          className="px-6 py-2.5 rounded-[var(--radius-md)] border border-surface-border text-text-primary hover:bg-surface-hover">
          取消
        </button>
      </div>
    </form>
  );
}
