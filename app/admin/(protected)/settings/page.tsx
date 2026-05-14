'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const response = await fetch('/api/admin/settings');
      const data = (await response.json()) as Record<string, string>;
      setForm(data);
      setLoading(false);
    };

    void loadSettings();
  }, []);

  const update = (key: string, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setSaving(false);
    router.refresh();
  };

  if (loading) {
    return <div className="text-text-tertiary">加载中...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      <section className="glass-card rounded-[var(--radius-lg)] space-y-4 p-6">
        <h2 className="text-heading-3 text-text-primary">基本信息</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="站点名称" value={form.site_name || ''} onChange={(value) => update('site_name', value)} />
          <Field label="首页标题" value={form.site_title || ''} onChange={(value) => update('site_title', value)} />
          <Field
            label="描述"
            value={form.site_description || ''}
            onChange={(value) => update('site_description', value)}
            className="col-span-2"
          />
          <Field
            label="部署 URL"
            value={form.site_url || ''}
            onChange={(value) => update('site_url', value)}
            className="col-span-2"
          />
          <Field label="作者" value={form.site_author || ''} onChange={(value) => update('site_author', value)} />
        </div>
      </section>

      <section className="glass-card rounded-[var(--radius-lg)] space-y-4 p-6">
        <h2 className="text-heading-3 text-text-primary">背景媒体</h2>
        <div className="grid grid-cols-2 gap-4">
          <SelectField
            label="背景来源"
            value={form.background_use_default || 'true'}
            onChange={(value) => update('background_use_default', value)}
            options={[
              { label: '使用默认背景', value: 'true' },
              { label: '使用自定义媒体', value: 'false' },
            ]}
          />
          <Field
            label="媒体 URL"
            value={form.background_media_url || ''}
            onChange={(value) => update('background_media_url', value)}
            placeholder="/images/backgrounds/editorial-paper.svg 或 /videos/background.mp4"
          />
        </div>
        <p className="text-sm leading-7 text-text-secondary">
          支持常见图片链接，也支持 `.mp4`、`.webm`、`.ogg` 等视频链接。背景会固定铺满，并通过统一透明遮罩保护前端 UI 的可读性和布局稳定性。
        </p>
      </section>

      <section className="glass-card rounded-[var(--radius-lg)] space-y-4 p-6">
        <h2 className="text-heading-3 text-text-primary">关于页</h2>
        <Field
          label="关于页标题"
          value={form.page_about_title || ''}
          onChange={(value) => update('page_about_title', value)}
        />
        <TextAreaField
          label="关于页内容（Markdown）"
          value={form.page_about_content || ''}
          onChange={(value) => update('page_about_content', value)}
        />
      </section>

      <section className="glass-card rounded-[var(--radius-lg)] space-y-4 p-6">
        <h2 className="text-heading-3 text-text-primary">社交链接</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="GitHub" value={form.links_github || ''} onChange={(value) => update('links_github', value)} />
          <Field label="Twitter" value={form.links_twitter || ''} onChange={(value) => update('links_twitter', value)} />
          <Field label="Email" value={form.links_email || ''} onChange={(value) => update('links_email', value)} />
        </div>
      </section>

      <section className="glass-card rounded-[var(--radius-lg)] space-y-4 p-6">
        <h2 className="text-heading-3 text-text-primary">首页文案</h2>

        <h3 className="text-text-secondary font-medium mt-4 mb-2 text-sm">Hero区</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Hero 眉标" value={form.home_hero_kicker || ''} onChange={(value) => update('home_hero_kicker', value)} />
          <Field label="主按钮文字" value={form.home_hero_cta_label || ''} onChange={(value) => update('home_hero_cta_label', value)} />
          <Field label="次按钮文字" value={form.home_hero_cta_secondary_label || ''} onChange={(value) => update('home_hero_cta_secondary_label', value)} />
          <Field label="文章总数标签" value={form.home_hero_stat_posts_label || ''} onChange={(value) => update('home_hero_stat_posts_label', value)} />
          <Field label="关注主题标签" value={form.home_hero_stat_tags_label || ''} onChange={(value) => update('home_hero_stat_tags_label', value)} />
          <Field label="最近更新标签" value={form.home_hero_stat_latest_label || ''} onChange={(value) => update('home_hero_stat_latest_label', value)} />
          <Field label="Lead 卡片标题" value={form.home_hero_lead_card_kicker || ''} onChange={(value) => update('home_hero_lead_card_kicker', value)} />
          <Field label="写作主题眉标" value={form.home_hero_now_writing_kicker || ''} onChange={(value) => update('home_hero_now_writing_kicker', value)} />
          <Field label="阅读体验眉标" value={form.home_hero_reader_exp_kicker || ''} onChange={(value) => update('home_hero_reader_exp_kicker', value)} />
        </div>
        <TextAreaField
          label="Lead 卡片描述"
          value={form.home_hero_lead_card_desc || ''}
          onChange={(value) => update('home_hero_lead_card_desc', value)}
        />
        <TextAreaField
          label="写作主题列表"
          value={form.home_hero_now_writing_topics || ''}
          onChange={(value) => update('home_hero_now_writing_topics', value)}
          placeholder='JSON 数组，如 ["主题1","主题2"]'
        />
        <TextAreaField
          label="阅读体验描述"
          value={form.home_hero_reader_exp_desc || ''}
          onChange={(value) => update('home_hero_reader_exp_desc', value)}
        />

        <h3 className="text-text-secondary font-medium mt-4 mb-2 text-sm">精选区</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="精选区眉标" value={form.home_featured_kicker || ''} onChange={(value) => update('home_featured_kicker', value)} />
          <Field label="精选区标题" value={form.home_featured_title || ''} onChange={(value) => update('home_featured_title', value)} />
          <Field label="精选区链接文字" value={form.home_featured_cta || ''} onChange={(value) => update('home_featured_cta', value)} />
        </div>

        <h3 className="text-text-secondary font-medium mt-4 mb-2 text-sm">最新区</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="最新区眉标" value={form.home_latest_kicker || ''} onChange={(value) => update('home_latest_kicker', value)} />
          <Field label="最新区标题" value={form.home_latest_title || ''} onChange={(value) => update('home_latest_title', value)} />
        </div>

        <h3 className="text-text-secondary font-medium mt-4 mb-2 text-sm">侧边栏</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="侧边栏眉标" value={form.home_sidebar_kicker || ''} onChange={(value) => update('home_sidebar_kicker', value)} />
          <Field label="侧边栏标题" value={form.home_sidebar_title || ''} onChange={(value) => update('home_sidebar_title', value)} />
        </div>
        <TextAreaField
          label="侧边栏描述"
          value={form.home_sidebar_desc || ''}
          onChange={(value) => update('home_sidebar_desc', value)}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field label="特性条目 1 编号" value={form.home_sidebar_item_1_label || ''} onChange={(value) => update('home_sidebar_item_1_label', value)} />
        </div>
        <TextAreaField
          label="特性条目 1 描述"
          value={form.home_sidebar_item_1_desc || ''}
          onChange={(value) => update('home_sidebar_item_1_desc', value)}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field label="特性条目 2 编号" value={form.home_sidebar_item_2_label || ''} onChange={(value) => update('home_sidebar_item_2_label', value)} />
        </div>
        <TextAreaField
          label="特性条目 2 描述"
          value={form.home_sidebar_item_2_desc || ''}
          onChange={(value) => update('home_sidebar_item_2_desc', value)}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field label="特性条目 3 编号" value={form.home_sidebar_item_3_label || ''} onChange={(value) => update('home_sidebar_item_3_label', value)} />
        </div>
        <TextAreaField
          label="特性条目 3 描述"
          value={form.home_sidebar_item_3_desc || ''}
          onChange={(value) => update('home_sidebar_item_3_desc', value)}
        />
      </section>

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white transition hover:bg-accent-hover disabled:opacity-50"
      >
        {saving ? '保存中...' : '保存设置'}
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  className,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}) {
  const inputClass =
    'w-full rounded-[var(--radius-sm)] border border-surface-border bg-white/80 px-3 py-2 text-sm text-[#172126] placeholder:text-text-tertiary backdrop-blur-md transition focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/10 dark:bg-white/10 dark:text-[#edf2ef]';
  return (
    <div className={className}>
      <label className="mb-1 block text-sm text-text-secondary">{label}</label>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm text-text-secondary">{label}</label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-[var(--radius-sm)] border border-surface-border bg-white/80 px-3 py-2 text-sm text-[#172126] backdrop-blur-md transition focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/10 dark:bg-white/10 dark:text-[#edf2ef]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm text-text-secondary">{label}</label>
      <textarea
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        rows={8}
        className="w-full rounded-[var(--radius-sm)] border border-surface-border bg-white/80 px-3 py-2 text-sm text-[#172126] placeholder:text-text-tertiary backdrop-blur-md transition focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/10 dark:bg-white/10 dark:text-[#edf2ef]"
      />
    </div>
  );
}
