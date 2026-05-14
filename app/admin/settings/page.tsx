'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => { setForm(d); setLoading(false); });
  }, []);

  const update = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setSaving(false);
    router.refresh();
  };

  if (loading) return <div className="text-text-tertiary">加载中...</div>;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <h2 className="text-heading-3 text-text-primary">基本信息</h2>
      <div className="grid grid-cols-2 gap-4">
        <Field label="站点名称" value={form.site_name || ''} onChange={v => update('site_name', v)} />
        <Field label="首页标题" value={form.site_title || ''} onChange={v => update('site_title', v)} />
        <Field label="描述" value={form.site_description || ''} onChange={v => update('site_description', v)} className="col-span-2" />
        <Field label="部署 URL" value={form.site_url || ''} onChange={v => update('site_url', v)} className="col-span-2" />
        <Field label="作者" value={form.site_author || ''} onChange={v => update('site_author', v)} />
      </div>

      <h2 className="text-heading-3 text-text-primary pt-4 border-t border-surface-border">社交链接</h2>
      <div className="grid grid-cols-2 gap-4">
        <Field label="GitHub" value={form.links_github || ''} onChange={v => update('links_github', v)} />
        <Field label="Twitter" value={form.links_twitter || ''} onChange={v => update('links_twitter', v)} />
        <Field label="Email" value={form.links_email || ''} onChange={v => update('links_email', v)} />
      </div>

      <button type="submit" disabled={saving}
        className="px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover disabled:opacity-50">
        {saving ? '保存中...' : '保存设置'}
      </button>
    </form>
  );
}

function Field({ label, value, onChange, className }: {
  label: string; value: string; onChange: (v: string) => void; className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-sm text-text-secondary mb-1">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
    </div>
  );
}
