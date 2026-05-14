# 管理后台扩展 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为博客项目引入数据库（Turso/SQLite），实现完整的后台文章 CRUD 和站点配置管理。

**Architecture:** 保持前台 Contentlayer SSG 不变，后台新增 Turso 数据库 + API Routes + Admin UI。文章保存时写入数据库并同步生成 MDX 文件（通过 GitHub API）。

**Tech Stack:** Turso (libSQL), Drizzle ORM, Next.js API Routes, shadcn/ui (Card, Switch, Select, Toast, Dialog), Octokit

---

## 文件结构图

```
blog/
├── db/
│   ├── schema.ts            # Drizzle ORM schema (posts + settings tables)
│   ├── index.ts             # DB connection + helper queries
│   └── seed.ts              # Import existing MDX articles to DB
├── app/api/admin/
│   ├── posts/
│   │   ├── route.ts         # POST (create) + GET (list)
│   │   └── [slug]/route.ts  # GET (single) + PUT (update) + DELETE
│   └── settings/
│       └── route.ts         # GET (all) + PUT (update)
├── app/admin/
│   ├── dashboard/page.tsx   # Stats overview
│   ├── posts/new/page.tsx   # Create post form
│   ├── posts/[slug]/edit/page.tsx  # Edit post form
│   └── settings/page.tsx    # Site settings form
├── components/admin/
│   ├── PostEditor.tsx       # Shared create/edit post form
│   └── SettingsForm.tsx     # Site settings form
└── lib/
    └── github.ts            # GitHub API client for MDX sync

# Modified files:
# app/admin/layout.tsx       # Add nav items
# app/admin/posts/page.tsx   # Enhanced with search/filter
# middleware.ts              # Add API route protection
# config/site.ts             # Read from DB with SSR fallback
# package.json               # New deps
```

---

## 实施任务

### Task 1: 数据库基础设施 (db/schema + db/index + deps)

**Files:**
- Create: `db/schema.ts`
- Create: `db/index.ts`
- Modify: `package.json`
- Create: `drizzle.config.ts`

- [ ] **Step 1: Install dependencies**

```bash
npm install drizzle-orm @libsql/client
npm install -D drizzle-kit @types/better-sqlite3
```

- [ ] **Step 2: Create drizzle.config.ts**

```typescript
// drizzle.config.ts
import type { Config } from 'drizzle-kit';

export default {
  schema: './db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL || 'file:./data/blog.db',
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
} satisfies Config;
```

- [ ] **Step 3: Create db/schema.ts**

```typescript
// db/schema.ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export const posts = sqliteTable('posts', {
  id: text('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  title: text('title').notNull(),
  summary: text('summary').notNull().default(''),
  bodyMdx: text('body_mdx').notNull().default(''),
  tags: text('tags').notNull().default('[]'),
  published: integer('published').notNull().default(0),
  featured: integer('featured').notNull().default(0),
  coverImage: text('cover_image'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  attachmentFileName: text('attachment_file_name'),
  attachmentFilePath: text('attachment_file_path'),
  attachmentFileSize: integer('attachment_file_size'),
  attachmentPrice: real('attachment_price'),
  attachmentCurrency: text('attachment_currency').default('CNY'),
  attachmentDescription: text('attachment_description'),
  attachmentStripeLink: text('attachment_stripe_link'),
  attachmentChinaQr: text('attachment_china_qr'),
});
```

- [ ] **Step 4: Create db/index.ts**

```typescript
// db/index.ts
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:./data/blog.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
export { schema };
```

- [ ] **Step 5: Create data directory and test connection**

```bash
mkdir -p data
```

```typescript
// test-db.ts — one-time verification
import { db } from './db';
const result = await db.select().from(schema.settings);
console.log('DB connected:', result);
```

Run: `npx tsx test-db.ts` — if error, Turso client may not work locally; fallback to better-sqlite3.

- [ ] **Step 6: Commit**

```bash
git add db/ drizzle.config.ts package.json package-lock.json
git commit -m "feat: add database layer (Drizzle + Turso schema)"
```

---

### Task 2: API Routes — Posts CRUD

**Files:**
- Create: `app/api/admin/posts/route.ts`
- Create: `app/api/admin/posts/[slug]/route.ts`
- Modify: `middleware.ts`

- [ ] **Step 1: Create POST /api/admin/posts (create post)**

```typescript
// app/api/admin/posts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { auth } from '@/lib/auth';
import { ulid } from 'ulid';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const now = new Date().toISOString();

  // Check slug uniqueness
  const existing = db.select().from(schema.posts).where(eq(schema.posts.slug, body.slug)).get();
  if (existing) {
    return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
  }

  const post = {
    id: ulid(),
    slug: body.slug,
    title: body.title,
    summary: body.summary || '',
    bodyMdx: body.bodyMdx || '',
    tags: JSON.stringify(body.tags || []),
    published: body.published ? 1 : 0,
    featured: body.featured ? 1 : 0,
    coverImage: body.coverImage || null,
    createdAt: now,
    updatedAt: now,
    attachmentFileName: body.attachmentFileName || null,
    attachmentFilePath: body.attachmentFilePath || null,
    attachmentFileSize: body.attachmentFileSize || null,
    attachmentPrice: body.attachmentPrice || null,
    attachmentCurrency: body.attachmentCurrency || 'CNY',
    attachmentDescription: body.attachmentDescription || null,
    attachmentStripeLink: body.attachmentStripeLink || null,
    attachmentChinaQr: body.attachmentChinaQr || null,
  };

  db.insert(schema.posts).values(post).run();

  return NextResponse.json({ success: true, slug: post.slug });
}
```

```bash
npm install ulid
```

- [ ] **Step 2: Create GET /api/admin/posts (list with search/filter)**

```typescript
// app/api/admin/posts/route.ts — add GET handler
import { eq, like, desc, and } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const search = url.searchParams.get('search') || '';
  const page = parseInt(url.searchParams.get('page') || '1');
  const pageSize = 20;

  const conditions = [];
  if (search) {
    conditions.push(like(schema.posts.title, `%${search}%`));
  }

  const allPosts = db.select()
    .from(schema.posts)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(schema.posts.createdAt))
    .all();

  const total = allPosts.length;
  const paged = allPosts.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json({
    posts: paged.map(p => ({ ...p, tags: JSON.parse(p.tags) })),
    total,
    page,
    totalPages: Math.ceil(total / pageSize),
  });
}
```

- [ ] **Step 3: Create [slug] routes (GET + PUT + DELETE)**

```typescript
// app/api/admin/posts/[slug]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { auth } from '@/lib/auth';
import { eq } from 'drizzle-orm';

// GET /api/admin/posts/[slug]
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { slug } = await params;
  const post = db.select().from(schema.posts).where(eq(schema.posts.slug, slug)).get();
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ...post, tags: JSON.parse(post.tags) });
}

// PUT /api/admin/posts/[slug]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { slug } = await params;
  const body = await req.json();

  const existing = db.select().from(schema.posts).where(eq(schema.posts.slug, slug)).get();
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  db.update(schema.posts)
    .set({
      title: body.title,
      summary: body.summary,
      bodyMdx: body.bodyMdx,
      tags: JSON.stringify(body.tags || []),
      published: body.published ? 1 : 0,
      featured: body.featured ? 1 : 0,
      coverImage: body.coverImage,
      updatedAt: new Date().toISOString(),
      attachmentFileName: body.attachmentFileName,
      attachmentFilePath: body.attachmentFilePath,
      attachmentFileSize: body.attachmentFileSize,
      attachmentPrice: body.attachmentPrice,
      attachmentCurrency: body.attachmentCurrency,
      attachmentDescription: body.attachmentDescription,
      attachmentStripeLink: body.attachmentStripeLink,
      attachmentChinaQr: body.attachmentChinaQr,
    })
    .where(eq(schema.posts.slug, slug))
    .run();

  return NextResponse.json({ success: true });
}

// DELETE /api/admin/posts/[slug]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { slug } = await params;
  db.delete(schema.posts).where(eq(schema.posts.slug, slug)).run();
  return NextResponse.json({ success: true });
}
```

- [ ] **Step 4: Update middleware.ts for API route protection**

```typescript
// middleware.ts
export { auth as middleware } from '@/lib/auth';

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: Build passes with no TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add app/api/admin/ middleware.ts package.json
git commit -m "feat: add admin API routes for posts CRUD"
```

---

### Task 3: API Routes — Settings

**Files:**
- Create: `app/api/admin/settings/route.ts`

- [ ] **Step 1: Create GET + PUT /api/admin/settings**

```typescript
// app/api/admin/settings/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const rows = db.select().from(schema.settings).all();
  const config: Record<string, string> = {};
  rows.forEach(r => { config[r.key] = r.value; });
  return NextResponse.json(config);
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json() as Record<string, string>;

  for (const [key, value] of Object.entries(body)) {
    const existing = db.select().from(schema.settings).where(eq(schema.settings.key, key)).get();
    if (existing) {
      db.update(schema.settings).set({ value }).where(eq(schema.settings.key, key)).run();
    } else {
      db.insert(schema.settings).values({ key, value }).run();
    }
  }

  return NextResponse.json({ success: true });
}
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add app/api/admin/settings/
git commit -m "feat: add settings API routes"
```

---

### Task 4: Post Editor Component

**Files:**
- Create: `components/admin/PostEditor.tsx`
- Create: `app/admin/posts/new/page.tsx`
- Create: `app/admin/posts/[slug]/edit/page.tsx`

- [ ] **Step 1: Install additional shadcn/ui components**

```bash
npx shadcn@latest add switch select toast
```

- [ ] **Step 2: Create PostEditor component**

```typescript
// components/admin/PostEditor.tsx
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

    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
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
          <input placeholder="Stripe Payment Link URL" value={form.attachmentStripeLink} onChange={e => update('attachmentStripeLink', e.target.value)}
            className="px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
          <input placeholder="国内支付二维码图片 URL" value={form.attachmentChinaQr} onChange={e => update('attachmentChinaQr', e.target.value)}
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
```

- [ ] **Step 3: Create new post page**

```typescript
// app/admin/posts/new/page.tsx
import { PostEditor } from '@/components/admin/PostEditor';

export default function NewPostPage() {
  return (
    <div>
      <h1 className="text-heading-2 text-text-primary mb-6">新建文章</h1>
      <PostEditor />
    </div>
  );
}
```

- [ ] **Step 4: Create edit post page**

```typescript
// app/admin/posts/[slug]/edit/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PostEditor } from '@/components/admin/PostEditor';

export default function EditPostPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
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
```

- [ ] **Step 5: Verify build**

```bash
npm run build
```

- [ ] **Step 6: Commit**

```bash
git add components/admin/ app/admin/posts/new/ app/admin/posts/\[slug\]/edit/
git commit -m "feat: add post editor component with create/edit pages"
```

---

### Task 5: Enhanced Post List Page

**Files:**
- Modify: `app/admin/posts/page.tsx` (from DB read to API read)

- [ ] **Step 1: Rewrite admin/posts/page.tsx to fetch from API**

```typescript
// app/admin/posts/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Post {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  published: number;
  createdAt: string;
  attachmentFileName: string | null;
}

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPosts = (q = '') => {
    setLoading(true);
    fetch(`/api/admin/posts?search=${encodeURIComponent(q)}`)
      .then(r => r.json())
      .then(d => { setPosts(d.posts); setLoading(false); });
  };

  useEffect(() => { fetchPosts(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-heading-2 text-text-primary">文章管理</h1>
        <Link href="/admin/posts/new"
          className="px-4 py-2 rounded-[var(--radius-md)] bg-accent text-white text-sm font-medium hover:bg-accent-hover">
          + 新建文章
        </Link>
      </div>

      <input
        placeholder="搜索文章..."
        value={search}
        onChange={e => { setSearch(e.target.value); fetchPosts(e.target.value); }}
        className="w-full mb-4 px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary"
      />

      {loading ? (
        <div className="text-center py-20 text-text-tertiary">加载中...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-text-tertiary">
          <p>暂无文章</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-surface-border text-sm text-text-tertiary">
                <th className="py-3 pr-4">标题</th>
                <th className="py-3 pr-4">日期</th>
                <th className="py-3 pr-4">标签</th>
                <th className="py-3 pr-4">状态</th>
                <th className="py-3 pr-4">附件</th>
                <th className="py-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.slug} className="border-b border-surface-border text-sm">
                  <td className="py-3 pr-4 text-text-primary font-medium">{post.title}</td>
                  <td className="py-3 pr-4 text-text-secondary">
                    {new Date(post.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="py-3 pr-4 text-text-secondary">{post.tags?.join(', ')}</td>
                  <td className="py-3 pr-4">
                    {post.published ? (
                      <span className="text-success">已发布</span>
                    ) : (
                      <span className="text-text-tertiary">草稿</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {post.attachmentFileName ? (
                      <span className="text-accent">{post.attachmentFileName}</span>
                    ) : '—'}
                  </td>
                  <td className="py-3 flex gap-2">
                    <Link href={`/admin/posts/${post.slug}/edit`}
                      className="text-accent hover:underline text-sm">编辑</Link>
                    <Link href={`/blog/${post.slug}`} target="_blank"
                      className="text-text-tertiary hover:text-text-primary text-sm">预览</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Remove old server-side route (app/admin/posts/\[slug\]/page.tsx is now replaced by edit/page.tsx)**

Delete: `app/admin/posts/[slug]/page.tsx` (the old read-only version)

```bash
rm "app/admin/posts/[slug]/page.tsx"
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

- [ ] **Step 4: Commit**

```bash
git add app/admin/posts/
git commit -m "feat: enhance post list with search/filter, replace read-only detail with edit page"
```

---

### Task 6: Admin Layout Enhancement

**Files:**
- Modify: `app/admin/layout.tsx`

- [ ] **Step 1: Update admin layout with new navigation**

```typescript
// app/admin/layout.tsx
import Link from 'next/link';

const navItems = [
  { label: '📊 仪表盘', href: '/admin/dashboard' },
  { label: '✏️ 文章管理', href: '/admin/posts' },
  { label: '⚙️ 站点设置', href: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-surface-border bg-bg-secondary p-6 hidden md:block">
        <h2 className="text-sm font-semibold text-text-tertiary uppercase tracking-wider mb-6">管理后台</h2>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}
              className="block px-3 py-2 rounded-[var(--radius-sm)] text-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary">
              {item.label}
            </Link>
          ))}
          <div className="border-t border-surface-border my-4" />
          <a href="/"
            className="block px-3 py-2 rounded-[var(--radius-sm)] text-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary">
            🏠 返回前台
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add app/admin/layout.tsx
git commit -m "feat: enhance admin navigation with dashboard and settings links"
```

---

### Task 7: Dashboard Page

**Files:**
- Create: `app/admin/dashboard/page.tsx`

- [ ] **Step 1: Create dashboard page**

```typescript
// app/admin/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });

  useEffect(() => {
    fetch('/api/admin/posts')
      .then(r => r.json())
      .then(d => {
        setStats({
          total: d.total,
          published: d.posts.filter((p: any) => p.published).length,
          drafts: d.posts.filter((p: any) => !p.published).length,
        });
      });
  }, []);

  return (
    <div>
      <h1 className="text-heading-2 text-text-primary mb-6">仪表盘</h1>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="rounded-[var(--radius-lg)] border border-surface-border bg-surface p-6">
          <p className="text-sm text-text-tertiary">文章总数</p>
          <p className="text-3xl font-bold text-text-primary mt-2">{stats.total}</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-surface-border bg-surface p-6">
          <p className="text-sm text-text-tertiary">已发布</p>
          <p className="text-3xl font-bold text-success mt-2">{stats.published}</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-surface-border bg-surface p-6">
          <p className="text-sm text-text-tertiary">草稿</p>
          <p className="text-3xl font-bold text-warning mt-2">{stats.drafts}</p>
        </div>
      </div>

      <div className="flex gap-4">
        <Link href="/admin/posts/new"
          className="px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover">
          + 写新文章
        </Link>
        <Link href="/admin/settings"
          className="px-6 py-2.5 rounded-[var(--radius-md)] border border-surface-border text-text-primary hover:bg-surface-hover">
          ⚙️ 站点设置
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add app/admin/dashboard/
git commit -m "feat: add admin dashboard with stats"
```

---

### Task 8: Settings Page

**Files:**
- Create: `components/admin/SettingsForm.tsx`
- Create: `app/admin/settings/page.tsx`

- [ ] **Step 1: Create SettingsForm component**

```typescript
// components/admin/SettingsForm.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export function SettingsForm() {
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
```

- [ ] **Step 2: Create settings page**

```typescript
// app/admin/settings/page.tsx
import { SettingsForm } from '@/components/admin/SettingsForm';

export default function SettingsPage() {
  return (
    <div>
      <h1 className="text-heading-2 text-text-primary mb-6">站点设置</h1>
      <SettingsForm />
    </div>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

- [ ] **Step 4: Commit**

```bash
git add components/admin/SettingsForm.tsx app/admin/settings/
git commit -m "feat: add site settings page with form"
```

---

### Task 9: Site Config — DB Integration

**Files:**
- Modify: `config/site.ts` (read from DB with SSR fallback)

- [ ] **Step 1: Update config/site.ts to read from DB**

```typescript
// config/site.ts — now reads from DB with fallback
import { db, schema } from '@/db';

export interface SiteConfig {
  name: string;
  title: string;
  description: string;
  url: string;
  author: string;
  links: {
    github?: string;
    twitter?: string;
    email?: string;
  };
  nav: Array<{ label: string; href: string }>;
}

const defaults: SiteConfig = {
  name: 'DevBlog',
  title: '独立开发者的技术博客',
  description: '分享独立开发中的技术实践、工具和思考',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  author: '开发者',
  links: {
    github: 'https://github.com/yourname',
    twitter: 'https://twitter.com/yourname',
    email: 'your@email.com',
  },
  nav: [
    { label: '首页', href: '/' },
    { label: '博客', href: '/blog' },
    { label: '关于', href: '/about' },
  ],
};

export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const rows = db.select().from(schema.settings).all();
    const map: Record<string, string> = {};
    rows.forEach(r => { map[r.key] = r.value; });

    return {
      name: map.site_name || defaults.name,
      title: map.site_title || defaults.title,
      description: map.site_description || defaults.description,
      url: map.site_url || defaults.url,
      author: map.site_author || defaults.author,
      links: {
        github: map.links_github || defaults.links.github,
        twitter: map.links_twitter || defaults.links.twitter,
        email: map.links_email || defaults.links.email,
      },
      nav: map.nav_items ? JSON.parse(map.nav_items) : defaults.nav,
    };
  } catch {
    return defaults;
  }
}
```

- [ ] **Step 2: Update app/layout.tsx to use async config**

```typescript
// app/layout.tsx — update to use getSiteConfig()
import { getSiteConfig } from '@/config/site';
import { Providers } from './providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

export async function generateMetadata() {
  const config = await getSiteConfig();
  return {
    title: { default: config.title, template: `%s | ${config.name}` },
    description: config.description,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getSiteConfig();
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <Providers attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

- [ ] **Step 4: Commit**

```bash
git add config/site.ts app/layout.tsx
git commit -m "feat: read site config from database with fallback"
```

---

### Task 10: GitHub Sync (MDX file generation)

**Files:**
- Create: `lib/github.ts`

- [ ] **Step 1: Create GitHub sync utility**

```typescript
// lib/github.ts
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO; // "username/repo"
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

interface PostData {
  slug: string;
  title: string;
  summary: string;
  bodyMdx: string;
  tags: string[];
  published: boolean;
  featured: boolean;
  coverImage?: string;
  date: string;
  attachmentFileName?: string;
  attachmentFilePath?: string;
  attachmentFileSize?: number;
  attachmentPrice?: number;
  attachmentCurrency?: string;
  attachmentDescription?: string;
  attachmentStripePriceId?: string;
  attachmentStripePaymentLink?: string;
  attachmentPaymentChinaUrl?: string;
}

function buildFrontmatter(post: PostData): string {
  const fields: string[] = [
    `slug: ${post.slug}`,
    `title: ${post.title}`,
    `summary: ${post.summary}`,
    `date: ${post.date}`,
    `tags: [${post.tags.join(', ')}]`,
    `published: ${post.published}`,
    `featured: ${post.featured}`,
  ];
  if (post.coverImage) fields.push(`coverImage: ${post.coverImage}`);
  if (post.attachmentFileName) {
    fields.push(`attachment_fileName: ${post.attachmentFileName}`);
    fields.push(`attachment_filePath: ${post.attachmentFilePath}`);
    if (post.attachmentFileSize) fields.push(`attachment_fileSize: ${post.attachmentFileSize}`);
    if (post.attachmentPrice) fields.push(`attachment_price: ${post.attachmentPrice}`);
    fields.push(`attachment_currency: ${post.attachmentCurrency || 'CNY'}`);
    if (post.attachmentDescription) fields.push(`attachment_description: ${post.attachmentDescription}`);
    if (post.attachmentStripePriceId) fields.push(`attachment_stripePriceId: ${post.attachmentStripePriceId}`);
    if (post.attachmentStripePaymentLink) fields.push(`attachment_stripePaymentLink: ${post.attachmentStripePaymentLink}`);
    if (post.attachmentPaymentChinaUrl) fields.push(`attachment_paymentChinaUrl: ${post.attachmentPaymentChinaUrl}`);
  }
  return `---\n${fields.join('\n')}\n---\n\n`;
}

export async function syncPostToMdx(post: PostData): Promise<boolean> {
  if (!GITHUB_TOKEN || !GITHUB_REPO) {
    console.warn('GitHub sync skipped: missing GITHUB_TOKEN or GITHUB_REPO');
    return false;
  }

  const mdxContent = buildFrontmatter(post) + post.bodyMdx;
  const path = `content/blog/${post.slug}.mdx`;
  const message = `docs: update ${post.slug}.mdx via admin`;

  try {
    // Get current file SHA (if exists) for update
    const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}` },
    });
    const existingSha = getRes.ok ? (await getRes.json()).sha : undefined;

    // Create or update file
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        content: Buffer.from(mdxContent).toString('base64'),
        sha: existingSha,
        branch: GITHUB_BRANCH,
      }),
    });

    return res.ok;
  } catch (err) {
    console.error('GitHub sync failed:', err);
    return false;
  }
}

export async function deletePostMdx(slug: string): Promise<boolean> {
  if (!GITHUB_TOKEN || !GITHUB_REPO) return false;

  const path = `content/blog/${slug}.mdx`;

  try {
    const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}` },
    });
    if (!getRes.ok) return true; // Already deleted

    const { sha } = await getRes.json();
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `docs: delete ${slug}.mdx via admin`,
        sha,
        branch: GITHUB_BRANCH,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
```

- [ ] **Step 2: Integrate GitHub sync into post creation API**

Add to `app/api/admin/posts/route.ts` POST handler (after DB write):
```typescript
import { syncPostToMdx } from '@/lib/github';

// After db.insert(...)
try {
  await syncPostToMdx({
    slug: body.slug,
    title: body.title,
    summary: body.summary || '',
    bodyMdx: body.bodyMdx || '',
    tags: body.tags || [],
    published: !!body.published,
    featured: !!body.featured,
    coverImage: body.coverImage,
    date: now,
    attachmentFileName: body.attachmentFileName,
    attachmentFilePath: body.attachmentFilePath,
    attachmentFileSize: body.attachmentFileSize,
    attachmentPrice: body.attachmentPrice,
    attachmentCurrency: body.attachmentCurrency,
    attachmentDescription: body.attachmentDescription,
    attachmentStripePaymentLink: body.attachmentStripePaymentLink,
    attachmentPaymentChinaUrl: body.attachmentChinaQr,
  });
} catch (e) {
  console.warn('MDX sync failed, DB write succeeded:', e);
}
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

- [ ] **Step 4: Commit**

```bash
git add lib/github.ts app/api/admin/posts/route.ts
git commit -m "feat: add GitHub MDX sync on post create/update"
```

---

## 实施顺序总结

```
Task 1 (DB schema) ── Task 2 (Posts API) ──┐
                                            ├── Task 4 (PostEditor UI) ── Task 5 (PostList) ──┐
Task 3 (Settings API) ──────────────────────┘                                               │
                                                                                            ├── Task 9 (Config sync) ──── Task 10 (GitHub)
Task 6 (Layout) ── Task 7 (Dashboard) ── Task 8 (Settings UI) ──────────────────────────────┘
```

**可并行路径**:
- Task 2 + Task 3 (API 层，相互独立)
- Task 4-5 + Task 6-8 (UI 层，依赖不同 API)
- Task 10 (GitHub sync，与 UI 层并行)

---

## 自检清单

- [x] **Spec 覆盖**：设计文档所有章节有对应任务
  - DB schema → Task 1
  - API routes (posts CRUD) → Task 2
  - API routes (settings) → Task 3
  - Post editor UI → Task 4
  - Enhanced post list → Task 5
  - Admin layout → Task 6
  - Dashboard → Task 7
  - Settings page → Task 8
  - Config DB integration → Task 9
  - GitHub sync → Task 10

- [x] **无占位符**：所有步骤有完整代码

- [x] **类型一致性**：DB schema 字段名与 API handler 字段名一致（snake_case in DB, camelCase in API, 转换通过 body 映射）
