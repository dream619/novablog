'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Code2, Heading2, ImagePlus, Link2, List, LoaderCircle, Quote } from 'lucide-react';

import { MarkdownPreview } from '@/components/admin/MarkdownPreview';

export interface PostFormData {
  title: string;
  slug: string;
  summary: string;
  bodyMarkdown: string;
  tags: string;
  published: boolean;
  featured: boolean;
  coverImage: string;
  attachmentFileName: string;
  attachmentFilePath: string;
  attachmentFileSize: string;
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

interface UploadResponse {
  url: string;
  fileName: string;
  size: number;
  alt: string;
  error?: string;
}

const emptyForm: PostFormData = {
  title: '',
  slug: '',
  summary: '',
  bodyMarkdown: '',
  tags: '',
  published: false,
  featured: false,
  coverImage: '',
  attachmentFileName: '',
  attachmentFilePath: '',
  attachmentFileSize: '',
  attachmentPrice: '',
  attachmentCurrency: 'CNY',
  attachmentDescription: '',
  attachmentStripeLink: '',
  attachmentChinaQr: '',
};

export function PostEditor({ initialData, isEditing, slug }: PostEditorProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const [form, setForm] = useState<PostFormData>(initialData || emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const inputClass =
    'w-full rounded-[var(--radius-sm)] border border-surface-border bg-white/80 px-3 py-2 text-sm text-[#172126] placeholder:text-text-tertiary backdrop-blur-md transition focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/10 disabled:opacity-50 dark:bg-white/10 dark:text-[#edf2ef]';

  const markdownStats = useMemo(() => {
    const wordCount = form.bodyMarkdown.trim() ? form.bodyMarkdown.trim().split(/\s+/).length : 0;
    const lineCount = form.bodyMarkdown ? form.bodyMarkdown.split('\n').length : 0;
    return { wordCount, lineCount };
  }, [form.bodyMarkdown]);

  const update = <K extends keyof PostFormData>(field: K, value: PostFormData[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const insertAtCursor = (snippet: string, selectionOffset = 0) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      update('bodyMarkdown', `${form.bodyMarkdown}${snippet}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const nextValue = `${form.bodyMarkdown.slice(0, start)}${snippet}${form.bodyMarkdown.slice(end)}`;

    update('bodyMarkdown', nextValue);

    window.requestAnimationFrame(() => {
      textarea.focus();
      const caret = start + selectionOffset;
      textarea.setSelectionRange(caret, caret);
    });
  };

  const wrapSelection = (before: string, after = before, placeholder = '') => {
    const textarea = textareaRef.current;
    if (!textarea) {
      insertAtCursor(`${before}${placeholder}${after}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = form.bodyMarkdown.slice(start, end) || placeholder;
    const snippet = `${before}${selected}${after}`;
    const nextValue = `${form.bodyMarkdown.slice(0, start)}${snippet}${form.bodyMarkdown.slice(end)}`;

    update('bodyMarkdown', nextValue);

    window.requestAnimationFrame(() => {
      textarea.focus();
      const selectionStart = start + before.length;
      const selectionEnd = selectionStart + selected.length;
      textarea.setSelectionRange(selectionStart, selectionEnd);
    });
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const payload = new FormData();
      payload.append('file', file);

      const response = await fetch('/api/admin/uploads', {
        method: 'POST',
        body: payload,
      });
      const data = (await response.json()) as UploadResponse;

      if (!response.ok) {
        window.alert(data.error || '图片上传失败');
        return;
      }

      const altText = data.alt || 'image';
      insertAtCursor(`\n![${altText}](${data.url})\n`, altText.length + 4);
    } finally {
      setUploading(false);
      if (uploadInputRef.current) {
        uploadInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    await uploadImage(file);
  };

  const handlePaste = async (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const imageItem = Array.from(event.clipboardData.items).find((item) => item.type.startsWith('image/'));
    if (!imageItem) {
      return;
    }

    const file = imageItem.getAsFile();
    if (!file) {
      return;
    }

    event.preventDefault();
    await uploadImage(file);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);

    const payload = {
      ...form,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      attachmentFileSize: form.attachmentFileSize ? Number.parseInt(form.attachmentFileSize, 10) : null,
      attachmentPrice: form.attachmentPrice ? Number.parseFloat(form.attachmentPrice) : null,
    };

    const url = isEditing ? `/api/admin/posts/${encodeURIComponent(slug ?? '')}` : '/api/admin/posts';
    const method = isEditing ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as { error?: string };

    setSaving(false);

    if (response.ok) {
      router.push('/admin/posts');
      router.refresh();
      return;
    }

    window.alert(data.error || '保存失败');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="glass-card space-y-6 rounded-[var(--radius-lg)] p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-text-secondary">标题 *</label>
            <input
              value={form.title}
              onChange={(event) => update('title', event.target.value)}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-text-secondary">Slug *</label>
            <input
              value={form.slug}
              onChange={(event) => update('slug', event.target.value)}
              required
              disabled={isEditing}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm text-text-secondary">摘要</label>
          <textarea
            value={form.summary}
            onChange={(event) => update('summary', event.target.value)}
            rows={2}
            className={inputClass}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <label className="mb-1 block text-sm text-text-secondary">正文（Markdown）</label>
                <p className="text-xs text-text-tertiary">
                  支持粘贴图片直接上传，或点击上传按钮后自动插入 Markdown 图片语法。
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => wrapSelection('## ', '', '小标题')}
                  className="rounded-full border border-surface-border px-3 py-1.5 text-xs text-text-secondary transition hover:bg-surface-hover"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Heading2 className="h-3.5 w-3.5" />
                    标题
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection('> ', '', '引用内容')}
                  className="rounded-full border border-surface-border px-3 py-1.5 text-xs text-text-secondary transition hover:bg-surface-hover"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Quote className="h-3.5 w-3.5" />
                    引用
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection('- ', '', '列表项')}
                  className="rounded-full border border-surface-border px-3 py-1.5 text-xs text-text-secondary transition hover:bg-surface-hover"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <List className="h-3.5 w-3.5" />
                    列表
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor('\n```ts\n// code\n```\n', 7)}
                  className="rounded-full border border-surface-border px-3 py-1.5 text-xs text-text-secondary transition hover:bg-surface-hover"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Code2 className="h-3.5 w-3.5" />
                    代码块
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor('[链接文字](https://example.com)', 1)}
                  className="rounded-full border border-surface-border px-3 py-1.5 text-xs text-text-secondary transition hover:bg-surface-hover"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Link2 className="h-3.5 w-3.5" />
                    链接
                  </span>
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => uploadInputRef.current?.click()}
                  className="rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-white transition hover:bg-accent-hover disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-1.5">
                    {uploading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                    上传图片
                  </span>
                </button>
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  onChange={(event) => void handleFileChange(event)}
                  className="hidden"
                />
              </div>
            </div>

            <textarea
              ref={textareaRef}
              value={form.bodyMarkdown}
              onChange={(event) => update('bodyMarkdown', event.target.value)}
              onPaste={(event) => void handlePaste(event)}
              rows={20}
              className={`${inputClass} min-h-[520px] resize-y font-mono leading-7`}
            />

            <div className="flex flex-wrap items-center gap-4 text-xs text-text-tertiary">
              <span>字数 {markdownStats.wordCount}</span>
              <span>行数 {markdownStats.lineCount}</span>
              <span>支持 Markdown、GFM 表格、代码块和图片</span>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-medium text-text-primary">实时预览</h3>
              <p className="text-xs text-text-tertiary">右侧随输入同步渲染，更容易在发文前检查版式。</p>
            </div>
            <div className="glass-card min-h-[520px] overflow-auto rounded-[var(--radius-md)] border border-surface-border p-5">
              <MarkdownPreview markdown={form.bodyMarkdown} />
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-text-secondary">标签（逗号分隔）</label>
            <input
              value={form.tags}
              onChange={(event) => update('tags', event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-text-secondary">封面图 URL</label>
            <input
              value={form.coverImage}
              onChange={(event) => update('coverImage', event.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => update('published', event.target.checked)}
              className="h-4 w-4 rounded border-surface-border bg-surface/60 text-accent transition focus:ring-accent/20"
            />
            <span className="text-sm text-text-primary">已发布</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => update('featured', event.target.checked)}
              className="h-4 w-4 rounded border-surface-border bg-surface/60 text-accent transition focus:ring-accent/20"
            />
            <span className="text-sm text-text-primary">精选</span>
          </label>
        </div>

        <details className="glass-card overflow-hidden rounded-[var(--radius-md)] border border-surface-border p-4">
          <summary className="cursor-pointer text-sm font-medium text-text-primary">附件配置（付费下载）</summary>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <input
              placeholder="文件名（Tool.zip）"
              value={form.attachmentFileName}
              onChange={(event) => update('attachmentFileName', event.target.value)}
              className={inputClass}
            />
            <input
              placeholder="文件路径（/files/tool.zip）"
              value={form.attachmentFilePath}
              onChange={(event) => update('attachmentFilePath', event.target.value)}
              className={inputClass}
            />
            <input
              type="number"
              placeholder="文件大小（字节）"
              value={form.attachmentFileSize}
              onChange={(event) => update('attachmentFileSize', event.target.value)}
              className={inputClass}
            />
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="价格"
                value={form.attachmentPrice}
                onChange={(event) => update('attachmentPrice', event.target.value)}
                className={inputClass}
              />
              <select
                value={form.attachmentCurrency}
                onChange={(event) => update('attachmentCurrency', event.target.value)}
                className={inputClass}
              >
                <option value="CNY">CNY</option>
                <option value="USD">USD</option>
              </select>
            </div>
            <input
              placeholder="附件描述"
              value={form.attachmentDescription}
              onChange={(event) => update('attachmentDescription', event.target.value)}
              className={inputClass}
            />
            <input
              placeholder="Stripe Payment Link"
              value={form.attachmentStripeLink}
              onChange={(event) => update('attachmentStripeLink', event.target.value)}
              className={inputClass}
            />
            <input
              placeholder="国内支付二维码 URL"
              value={form.attachmentChinaQr}
              onChange={(event) => update('attachmentChinaQr', event.target.value)}
              className={`${inputClass} md:col-span-2`}
            />
          </div>
        </details>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white transition hover:bg-accent-hover disabled:opacity-50"
        >
          {saving ? '保存中...' : isEditing ? '更新文章' : '创建文章'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-surface-border px-6 py-2.5 text-sm font-medium text-text-primary transition hover:bg-surface-hover"
        >
          取消
        </button>
      </div>
    </form>
  );
}
