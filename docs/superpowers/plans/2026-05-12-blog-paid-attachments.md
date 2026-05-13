# 个人博客 & 付费附件下载 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个个人博客网站，支持文章发布和付费附件下载（Stripe/国内支付），单人可维护，Vercel 一键部署。

**Architecture:** Next.js 14 App Router + Contentlayer (MDX 文件驱动) + shadcn/ui + next-auth。所有内容以本地 `.mdx` 文件管理，构建时编译为静态页面。付费附件流程为 Stripe Payment Link 跳转 → 回跳解锁下载。

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Contentlayer 2, shadcn/ui, next-auth v5, Stripe Payment Link

---

## 文件结构图

创建/修改的文件按职责组织如下：

```
blog/
├── content/
│   ├── blog/
│   │   ├── hello-world.mdx              # 示例文章（免费）
│   │   └── my-tool-release.mdx           # 示例文章（含付费附件）
│   └── pages/about.mdx                   # 关于页
│
├── public/
│   ├── files/tool-v2.zip                 # 示例附件文件
│   └── images/blog/my-tool-release/cover.png
│
├── config/
│   └── site.ts                           # 站点配置
│
├── lib/
│   ├── content.ts                        # 内容查询函数
│   ├── utils.ts                          # cn() 工具函数
│   └── auth.ts                           # next-auth 配置
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx                    # 导航栏
│   │   ├── Footer.tsx
│   │   └── MobileNav.tsx                 # 移动端抽屉
│   ├── blog/
│   │   ├── PostCard.tsx                  # 文章卡片
│   │   ├── PostList.tsx                  # 文章列表
│   │   ├── PostMeta.tsx                  # 文章元信息
│   │   ├── PostContent.tsx               # MDX 渲染
│   │   └── PostAttachment.tsx            # 付费附件下载区
│   ├── ui/                               # shadcn/ui 生成
│   └── ThemeToggle.tsx                   # 暗黑切换
│
├── app/
│   ├── layout.tsx                        # 根布局
│   ├── page.tsx                          # 主页
│   ├── blog/
│   │   ├── page.tsx                      # 博客列表
│   │   └── [slug]/page.tsx               # 文章详情
│   ├── admin/
│   │   ├── login/page.tsx                # 登录
│   │   ├── layout.tsx                    # 后台布局（auth）
│   │   └── posts/
│   │       ├── page.tsx                  # 文章管理列表
│   │       └── [slug]/page.tsx           # 文章编辑
│   └── api/auth/[...nextauth]/route.ts
│
├── contentlayer.config.ts
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

---

## 实施任务

### Task 1: 脚手架初始化 (scaffold)

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `contentlayer.config.ts` (via CLI + manual setup)
- Create: `config/site.ts`
- Create: `lib/utils.ts`
- Create: `app/layout.tsx` (minimal root layout)

- [ ] **Step 1: 创建 Next.js 项目**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm
```

Expected: 项目初始化完成，`npm run dev` 可启动。

- [ ] **Step 2: 安装 Contentlayer**

```bash
npm install contentlayer next-contentlayer2
```

- [ ] **Step 3: 配置 `contentlayer.config.ts`**

```typescript
// contentlayer.config.ts
import { defineDocumentType, makeSource } from 'contentlayer2/source-files';

export const Post = defineDocumentType(() => ({
  name: 'Post',
  filePathPattern: `blog/**/*.mdx`,
  contentType: 'mdx',
  fields: {
    slug: { type: 'string', required: true },
    title: { type: 'string', required: true },
    summary: { type: 'string', required: true },
    date: { type: 'date', required: true },
    tags: { type: 'list', of: { type: 'string' }, default: [] },
    published: { type: 'boolean', default: false },
    featured: { type: 'boolean', default: false },
    coverImage: { type: 'string' },
    // 附件下载字段
    attachment_fileName: { type: 'string' },
    attachment_filePath: { type: 'string' },
    attachment_fileSize: { type: 'number' },
    attachment_price: { type: 'number' },
    attachment_currency: { type: 'string', default: 'CNY' },
    attachment_description: { type: 'string' },
    attachment_stripePaymentLink: { type: 'string' },
    attachment_paymentChinaUrl: { type: 'string' },
  },
  computedFields: {
    readingTime: {
      type: 'number',
      resolve: (doc) => Math.ceil((doc.body.raw?.split(/\s+/).length ?? 0) / 200),
    },
  },
}));

export const Page = defineDocumentType(() => ({
  name: 'Page',
  filePathPattern: `pages/**/*.mdx`,
  contentType: 'mdx',
  fields: {
    title: { type: 'string', required: true },
  },
}));

export default makeSource({
  contentDirPath: 'content',
  documentTypes: [Post, Page],
});
```

- [ ] **Step 4: 更新 `next.config.mjs`**

```javascript
// next.config.mjs
import { withContentlayer } from 'next-contentlayer2';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

export default withContentlayer(nextConfig);
```

- [ ] **Step 5: 创建 `config/site.ts`**

```typescript
// config/site.ts
export const siteConfig = {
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
} as const;

export type SiteConfig = typeof siteConfig;
```

- [ ] **Step 6: 创建 `lib/utils.ts`**

```typescript
// lib/utils.ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

```bash
npm install clsx tailwind-merge
```

- [ ] **Step 7: 创建最小根布局**

```typescript
// app/layout.tsx
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import './globals.css';

export const metadata: Metadata = {
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 8: 验证构建**

```bash
npm run build
```

Expected: 构建成功，无错误。

- [ ] **Step 9: Commit**

```bash
git init
git add .
git commit -m "chore: initialize Next.js + Contentlayer scaffold"
```

---

### Task 2: 设计系统 (theme/provider + CSS variables)

**Files:**
- Modify: `app/globals.css`
- Create: `components/ThemeToggle.tsx`
- Create: `app/providers.tsx`

- [ ] **Step 1: 安装 next-themes**

```bash
npm install next-themes
```

- [ ] **Step 2: 编写全局样式和 CSS 变量**

```css
/* app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --bg-primary: #ffffff;
    --bg-secondary: #f8f9fa;
    --surface: #ffffff;
    --surface-hover: #f1f3f5;
    --surface-border: #dee2e6;
    --text-primary: #1a1a2e;
    --text-secondary: #495057;
    --text-tertiary: #868e96;
    --accent: #6366f1;
    --accent-hover: #4f46e5;
    --accent-foreground: #ffffff;
    --success: #22c55e;
    --warning: #f59e0b;
    --error: #ef4444;
    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 16px;
  }

  .dark {
    --bg-primary: #0a0a0f;
    --bg-secondary: #12121a;
    --surface: #1a1a2e;
    --surface-hover: #252540;
    --surface-border: #2d2d44;
    --text-primary: #e8e8f0;
    --text-secondary: #a0a0b8;
    --text-tertiary: #6c6c88;
    --accent: #818cf8;
    --accent-hover: #6366f1;
  }
}

@layer base {
  body {
    @apply bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased;
  }
}
```

- [ ] **Step 3: 创建 ThemeProvider**

```typescript
// app/providers.tsx
'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { type ThemeProviderProps } from 'next-themes/dist/types';

export function Providers({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

- [ ] **Step 4: 更新 `app/layout.tsx` 集成 Providers**

```typescript
// app/layout.tsx — 修改后
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <Providers attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 5: 创建 ThemeToggle**

```typescript
// components/ThemeToggle.tsx
'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-9 h-9" />; // 防止 hydration 闪烁

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-[var(--radius-sm)] hover:bg-[var(--surface-hover)] transition-colors"
      aria-label="切换主题"
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
}
```

- [ ] **Step 6: 安装 shadcn/ui**

```bash
npx shadcn-ui@latest init
```

选择: Default, Neutral/ Slate / Zinc / Gray color (choose one). Use CSS variables.

- [ ] **Step 7: 验证**

```bash
npm run build
```

Expected: 构建成功。

---

### Task 3: 布局壳 (Header / Footer / MobileNav)

**Files:**
- Create: `components/layout/Header.tsx`
- Create: `components/layout/Footer.tsx`
- Create: `components/layout/MobileNav.tsx`
- Modify: `app/layout.tsx` (集成布局组件)

- [ ] **Step 1: 创建 Header**

```typescript
// components/layout/Header.tsx
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { ThemeToggle } from '@/components/ThemeToggle';
import { MobileNav } from './MobileNav';

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--surface-border)] bg-[var(--bg-primary)]/80 backdrop-blur-md">
      <div className="max-w-5xl mx-auto flex items-center justify-between h-16 px-6">
        <Link href="/" className="text-xl font-bold text-[var(--text-primary)]">
          {siteConfig.name}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>

        {/* Mobile */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: 创建 MobileNav**

```typescript
// components/layout/MobileNav.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-[var(--radius-sm)] hover:bg-[var(--surface-hover)]"
        aria-label="菜单"
      >
        {open ? '✕' : '☰'}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <nav className="fixed right-4 top-20 z-50 w-48 rounded-[var(--radius-md)] border border-[var(--surface-border)] bg-[var(--surface)] p-4 shadow-lg">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </>
  );
}
```

- [ ] **Step 3: 创建 Footer**

```typescript
// components/layout/Footer.tsx
import { siteConfig } from '@/config/site';

export function Footer() {
  return (
    <footer className="border-t border-[var(--surface-border)] mt-20">
      <div className="max-w-5xl mx-auto py-8 px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-[var(--text-tertiary)]">
          © {new Date().getFullYear()} {siteConfig.name}. 保留所有权利。
        </p>
        <div className="flex items-center gap-4">
          {siteConfig.links.github && (
            <a href={siteConfig.links.github} target="_blank" rel="noopener noreferrer"
               className="text-sm text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
              GitHub
            </a>
          )}
          {siteConfig.links.twitter && (
            <a href={siteConfig.links.twitter} target="_blank" rel="noopener noreferrer"
               className="text-sm text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
              Twitter
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 4: 更新根布局集成 Header 和 Footer**

```typescript
// app/layout.tsx — 修改后
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function RootLayout({ children }: { children: React.ReactNode }) {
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

- [ ] **Step 5: 更新 Tailwind 配置扩展 CSS 变量**

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './content/**/*.mdx'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: 'var(--bg-primary)' },
        surface: { DEFAULT: 'var(--surface)', hover: 'var(--surface-hover)', border: 'var(--surface-border)' },
        text: { primary: 'var(--text-primary)', secondary: 'var(--text-secondary)', tertiary: 'var(--text-tertiary)' },
        accent: { DEFAULT: 'var(--accent)', hover: 'var(--accent-hover)', foreground: 'var(--accent-foreground)' },
      },
      borderRadius: { sm: 'var(--radius-sm)', md: 'var(--radius-md)', lg: 'var(--radius-lg)' },
      fontSize: {
        display: ['2.5rem', { lineHeight: '1.15', fontWeight: '700' }],
        'heading-1': ['2rem', { lineHeight: '1.25', fontWeight: '700' }],
        'heading-2': ['1.5rem', { lineHeight: '1.3', fontWeight: '600' }],
        'heading-3': ['1.25rem', { lineHeight: '1.4', fontWeight: '600' }],
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 6: 验证**

```bash
npm run build
```

Expected: 构建成功，无错误。`npm run dev` 后可看到 Header + Footer。

---

### Task 4: 内容查询层 (lib/content.ts)

**Files:**
- Create: `lib/content.ts`
- Create: `content/blog/hello-world.mdx`（示例文章）
- Create: `content/blog/my-tool-release.mdx`（含附件示例）
- Create: `content/pages/about.mdx`

- [ ] **Step 1: 创建内容查询模块**

```typescript
// lib/content.ts
import { allPosts, allPages } from 'contentlayer/generated';
import type { Post } from 'contentlayer/generated';

// 工具：将扁平 attachment_* 字段组装为嵌套对象
function normalizePost(post: any): Post {
  return {
    ...post,
    attachment: post.attachment_fileName
      ? {
          fileName: post.attachment_fileName,
          filePath: post.attachment_filePath,
          fileSize: post.attachment_fileSize,
          price: post.attachment_price,
          currency: post.attachment_currency || 'CNY',
          description: post.attachment_description,
          stripePaymentLink: post.attachment_stripePaymentLink,
          paymentChinaUrl: post.attachment_paymentChinaUrl,
        }
      : undefined,
  };
}

// 已发布文章
export function getPublishedPosts() {
  return allPosts
    .filter((p) => p.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map(normalizePost);
}

// 主页数据
export function getHomeData() {
  const all = getPublishedPosts();
  return {
    featured: all.filter((p) => p.featured),
    recent: all.slice(0, 6),
  };
}

// 分页文章列表
export function getPaginatedPosts(page = 1, pageSize = 10) {
  const all = getPublishedPosts();
  return {
    posts: all.slice((page - 1) * pageSize, page * pageSize),
    total: all.length,
    totalPages: Math.ceil(all.length / pageSize),
  };
}

// 单篇文章
export function getPost(slug: string) {
  const post = allPosts.find((p) => p.slug === slug && p.published);
  return post ? normalizePost(post) : null;
}

// 页面（about 等）
export function getPage(slug: string) {
  return allPages.find((p) => p._raw.flattenedPath === `pages/${slug}`) ?? null;
}

// 文章路径列表（供 generateStaticParams 使用）
export function getAllPostSlugs() {
  return allPosts.filter((p) => p.published).map((p) => ({ slug: p.slug }));
}
```

- [ ] **Step 2: 创建示例文章（免费）**

```markdown
---
slug: hello-world
title: Hello World — 我的第一个博客文章
summary: 这是博客的第一篇文章，介绍一下这个站点的定位和未来的写作计划。
date: 2026-05-01
tags: [公告, 杂谈]
published: true
featured: true
---

## 关于这个博客

这个站点是我作为独立开发者的个人博客。我会在这里分享：

- 技术实践和开发经验
- 独立开发的思考和感悟
- 我开发的工具和产品

## 技术栈

本站使用 Next.js + Contentlayer 构建，所有内容以 MDX 文件管理。
```

- [ ] **Step 3: 创建示例文章（含付费附件）**

```markdown
---
slug: my-tool-release
title: Tool Pro v2.0 — 跨平台效率工具发布
summary: 历时三个月重构，Tool Pro v2.0 正式发布。支持 macOS/Windows/Linux，性能提升 3 倍。
date: 2026-05-05
tags: [产品发布, 效率工具]
published: true
featured: true
coverImage: /images/blog/my-tool-release/cover.png
attachment_fileName: Tool-Pro-v2.0.zip
attachment_filePath: /files/tool-v2.zip
attachment_fileSize: 52428800
attachment_price: 29.9
attachment_currency: CNY
attachment_description: 包含 Tool Pro v2.0 安装包 + 使用指南 PDF + 示例配置文件
attachment_stripePaymentLink: https://buy.stripe.com/test_xxx
attachment_paymentChinaUrl: /images/blog/my-tool-release/qrcode.png
---

## 概述

经过三个月的密集开发，Tool Pro v2.0 终于来了！

## 新特性

- **全新的插件系统**：支持第三方扩展
- **性能提升**：核心算法重写，启动速度提升 3 倍
- **跨平台支持**：macOS / Windows / Linux 全平台覆盖
- **深色模式**：跟随系统自动切换

## 更新日志

### v2.0 (2026-05-05)

- 重构核心架构
- 新增插件 API
- 修复 27 个 bug
- 优化内存占用

## 下载

附件中包含 v2.0 正式版安装包，购买后即可下载。
```

- [ ] **Step 4: 创建关于页**

```markdown
---
title: 关于
---

## 关于我

一名独立开发者，专注于跨平台桌面工具的开发。

## 联系方式

- GitHub: [github.com/yourname](https://github.com/yourname)
- Email: your@email.com
```

- [ ] **Step 5: 验证**

```bash
npm run build
```

Expected: 构建成功，contentlayer 成功编译 3 个文档。

---

### Task 5: 博客列表 & 主页

**Files:**
- Create: `components/blog/PostCard.tsx`
- Create: `components/blog/PostList.tsx`
- Create: `components/blog/PostMeta.tsx`
- Create: `app/page.tsx`
- Create: `app/blog/page.tsx`

- [ ] **Step 1: 创建 PostMeta（日期/标签/阅读时间）**

```typescript
// components/blog/PostMeta.tsx
interface PostMetaProps {
  date: string;
  readingTime?: number;
  tags?: string[];
}

export function PostMeta({ date, readingTime, tags }: PostMetaProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--text-tertiary)]">
      <time dateTime={date}>{new Date(date).toLocaleDateString('zh-CN')}</time>
      {readingTime && <span>· {readingTime} 分钟阅读</span>}
      {tags?.map((tag) => (
        <span key={tag} className="px-2 py-0.5 rounded-full bg-[var(--bg-secondary)] text-xs">
          {tag}
        </span>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: 创建 PostCard**

```typescript
// components/blog/PostCard.tsx
import Link from 'next/link';
import { PostMeta } from './PostMeta';
import type { Post } from 'contentlayer/generated';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="group rounded-[var(--radius-lg)] border border-[var(--surface-border)] bg-[var(--surface)] p-6 transition-all hover:shadow-md hover:border-[var(--accent)]/30">
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-heading-2 text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
            {post.title}
          </h2>
          {post.attachment && (
            <span className="shrink-0 px-2.5 py-1 text-xs font-medium rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
              💰 付费
            </span>
          )}
        </div>
        <p className="mt-2 text-[var(--text-secondary)] line-clamp-2">{post.summary}</p>
        <div className="mt-4">
          <PostMeta date={post.date} readingTime={post.readingTime} tags={post.tags} />
        </div>
      </Link>
    </article>
  );
}
```

- [ ] **Step 3: 创建 PostList**

```typescript
// components/blog/PostList.tsx
import { PostCard } from './PostCard';
import type { Post } from 'contentlayer/generated';

interface PostListProps {
  posts: Post[];
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-20 text-[var(--text-tertiary)]">
        <p className="text-lg">还没有文章</p>
        <p className="text-sm mt-2">敬请期待</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </div>
  );
}
```

- [ ] **Step 4: 实现主页**

```typescript
// app/page.tsx
import { getHomeData } from '@/lib/content';
import { PostCard } from '@/components/blog/PostCard';
import { siteConfig } from '@/config/site';

export default function HomePage() {
  const { featured, recent } = getHomeData();

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <section className="mb-16">
        <h1 className="text-display text-[var(--text-primary)]">{siteConfig.title}</h1>
        <p className="mt-4 text-lg text-[var(--text-secondary)] max-w-2xl">
          {siteConfig.description}
        </p>
      </section>

      {featured.length > 0 && (
        <section className="mb-16">
          <h2 className="text-heading-2 text-[var(--text-primary)] mb-6">精选文章</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {featured.map((post) => (
              <PostCard key={post.slug} post={post as any} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-heading-2 text-[var(--text-primary)] mb-6">最新文章</h2>
        <div className="grid gap-6">
          {recent.map((post) => (
            <PostCard key={post.slug} post={post as any} />
          ))}
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 5: 实现博客列表页**

```typescript
// app/blog/page.tsx
import { getPaginatedPosts } from '@/lib/content';
import { PostList } from '@/components/blog/PostList';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '博客',
  description: '所有文章列表',
};

export default function BlogPage() {
  const { posts, totalPages, total } = getPaginatedPosts(1);

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-heading-1 text-[var(--text-primary)] mb-2">博客</h1>
      <p className="text-[var(--text-secondary)] mb-8">共 {total} 篇文章</p>
      <PostList posts={posts as any} />

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <a
              key={i}
              href={`/blog?page=${i + 1}`}
              className="px-3 py-1 rounded-[var(--radius-sm)] border border-[var(--surface-border)] text-sm hover:bg-[var(--surface-hover)]"
            >
              {i + 1}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 6: 验证**

```bash
npm run build
```

Expected: 构建成功。`/` 显示精选+最新文章，`/blog` 显示列表。

---

### Task 6: 文章详情 & MDX 渲染

**Files:**
- Create: `components/blog/PostContent.tsx`
- Create: `app/blog/[slug]/page.tsx`
- Create: `app/about/page.tsx`

- [ ] **Step 1: 安装 MDX 渲染依赖**

```bash
npm install rehype-pretty-code rehype-slug remark-gfm
```

- [ ] **Step 2: 创建 PostContent (MDX 渲染器)**

```typescript
// components/blog/PostContent.tsx
'use client';

import { useMDXComponent } from 'next-contentlayer2/hooks';

interface PostContentProps {
  code: string;
}

export function PostContent({ code }: PostContentProps) {
  const Component = useMDXComponent(code);

  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none
      prose-headings:text-[var(--text-primary)]
      prose-p:text-[var(--text-secondary)]
      prose-a:text-[var(--accent)]
      prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:bg-[var(--bg-secondary)]
      prose-pre:rounded-[var(--radius-md)] prose-pre:border prose-pre:border-[var(--surface-border)]
      prose-img:rounded-[var(--radius-md)]
    ">
      <Component />
    </div>
  );
}
```

- [ ] **Step 3: 实现 `app/blog/[slug]/page.tsx`**

```typescript
// app/blog/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { getPost, getAllPostSlugs } from '@/lib/content';
import { PostMeta } from '@/components/blog/PostMeta';
import { PostContent } from '@/components/blog/PostContent';
import { PostAttachment } from '@/components/blog/PostAttachment';
import type { Metadata } from 'next';

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  return getAllPostSlugs();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost(params.slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      type: 'article',
      publishedTime: post.date,
      tags: post.tags,
    },
  };
}

export default function BlogPostPage({ params }: Props) {
  const post = getPost(params.slug);
  if (!post) notFound();

  return (
    <article className="max-w-3xl mx-auto px-6 py-12">
      <header className="mb-8">
        <h1 className="text-heading-1 text-[var(--text-primary)] mb-4">{post.title}</h1>
        <PostMeta date={post.date} readingTime={post.readingTime} tags={post.tags} />
      </header>

      <PostContent code={post.body.code} />

      {post.attachment && (
        <div className="mt-12 pt-8 border-t border-[var(--surface-border)]">
          <PostAttachment attachment={post.attachment} slug={post.slug} />
        </div>
      )}
    </article>
  );
}
```

- [ ] **Step 4: 实现 About 页**

```typescript
// app/about/page.tsx
import { getPage } from '@/lib/content';
import { PostContent } from '@/components/blog/PostContent';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: '关于' };

export default function AboutPage() {
  const page = getPage('about');
  if (!page) return <div className="max-w-3xl mx-auto px-6 py-12">页面未找到</div>;

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-heading-1 text-[var(--text-primary)] mb-8">{page.title}</h1>
      <PostContent code={page.body.code} />
    </div>
  );
}
```

- [ ] **Step 5: 验证**

```bash
npm run build
```

Expected: 构建成功，文章详情页和 about 页可访问。

---

### Task 7: 付费附件下载 (PostAttachment 组件)

**Files:**
- Create: `components/blog/PostAttachment.tsx`
- Create: `public/files/tool-v2.zip`（占位文件）
- Create: `public/images/blog/my-tool-release/qrcode.png`（占位图片）

- [ ] **Step 1: 创建 PostAttachment 组件**

这是核心组件，处理整个付费下载流程。

```typescript
// components/blog/PostAttachment.tsx
'use client';

import { useState, useEffect } from 'react';

interface Attachment {
  fileName: string;
  filePath: string;
  fileSize: number;
  price: number;
  currency: string;
  description?: string;
  stripePaymentLink?: string;
  paymentChinaUrl?: string;
}

interface PostAttachmentProps {
  attachment: Attachment;
  slug: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatPrice(price: number, currency: string): string {
  if (currency === 'CNY') return `¥${price}`;
  return `$${price}`;
}

export function PostAttachment({ attachment, slug }: PostAttachmentProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [showChinaPay, setShowChinaPay] = useState(false);
  const [chinaPaid, setChinaPaid] = useState(false);

  // 检查支付状态
  useEffect(() => {
    // 检查 URL 参数 ?paid=1（Stripe 回跳）
    const params = new URLSearchParams(window.location.search);
    if (params.get('paid') === '1') {
      setUnlocked(true);
      // 清除参数，防止刷新后丢失
      window.history.replaceState({}, '', window.location.pathname);
    }

    // 检查 localStorage（国内支付手动确认）
    const local = localStorage.getItem(`paid_${slug}`);
    if (local === 'true') {
      setChinaPaid(true);
      setUnlocked(true);
    }
  }, [slug]);

  const handleChinaPayConfirm = () => {
    localStorage.setItem(`paid_${slug}`, 'true');
    setChinaPaid(true);
    setUnlocked(true);
    setShowChinaPay(false);
  };

  return (
    <div className="rounded-[var(--radius-lg)] border-2 border-[var(--accent)]/20 bg-[var(--surface)] p-6">
      <h3 className="text-heading-3 text-[var(--text-primary)] mb-4">📎 附件下载</h3>

      {/* 文件信息 */}
      <div className="flex items-center justify-between p-4 rounded-[var(--radius-md)] bg-[var(--bg-secondary)] mb-4">
        <div>
          <p className="font-medium text-[var(--text-primary)]">{attachment.fileName}</p>
          <p className="text-sm text-[var(--text-tertiary)]">{formatSize(attachment.fileSize)}</p>
        </div>
        {attachment.description && (
          <p className="text-sm text-[var(--text-secondary)] max-w-xs text-right">
            {attachment.description}
          </p>
        )}
      </div>

      {/* 未解锁：显示支付选项 */}
      {!unlocked && (
        <div>
          <p className="text-lg font-semibold text-[var(--text-primary)] mb-4">
            价格：{formatPrice(attachment.price, attachment.currency)}
          </p>

          <div className="flex flex-wrap gap-3">
            {attachment.stripePaymentLink && (
              <a
                href={attachment.stripePaymentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-6 py-2.5 rounded-[var(--radius-md)] bg-[var(--accent)] text-[var(--accent-foreground)] font-medium hover:bg-[var(--accent-hover)] transition-colors"
              >
                境外支付（ Stripe ）
              </a>
            )}

            {attachment.paymentChinaUrl && (
              <button
                onClick={() => setShowChinaPay(true)}
                className="inline-flex items-center px-6 py-2.5 rounded-[var(--radius-md)] border border-[var(--surface-border)] text-[var(--text-primary)] font-medium hover:bg-[var(--surface-hover)] transition-colors"
              >
                国内支付
              </button>
            )}
          </div>
        </div>
      )}

      {/* 国内支付弹窗 */}
      {showChinaPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowChinaPay(false)}>
          <div className="bg-[var(--surface)] p-8 rounded-[var(--radius-lg)] max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
            <h4 className="text-heading-3 text-[var(--text-primary)] mb-4">扫码支付</h4>
            <img
              src={attachment.paymentChinaUrl}
              alt="支付二维码"
              className="w-full aspect-square object-contain mb-4 rounded-[var(--radius-md)]"
            />
            <p className="text-sm text-[var(--text-secondary)] mb-4 text-center">
              支付完成后点击下方按钮解锁下载
            </p>
            <button
              onClick={handleChinaPayConfirm}
              className="w-full px-6 py-2.5 rounded-[var(--radius-md)] bg-[var(--accent)] text-[var(--accent-foreground)] font-medium hover:bg-[var(--accent-hover)] transition-colors"
            >
              我已支付，解锁下载
            </button>
            <button
              onClick={() => setShowChinaPay(false)}
              className="w-full mt-2 px-6 py-2.5 rounded-[var(--radius-md)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* 已解锁：显示下载 */}
      {unlocked && (
        <div className="p-4 rounded-[var(--radius-md)] bg-[var(--success)]/10 border border-[var(--success)]/20">
          <p className="text-sm font-medium text-[var(--success)] mb-3">✅ 购买成功，感谢支持！</p>
          <a
            href={attachment.filePath}
            download={attachment.fileName}
            className="inline-flex items-center px-6 py-2.5 rounded-[var(--radius-md)] bg-[var(--accent)] text-[var(--accent-foreground)] font-medium hover:bg-[var(--accent-hover)] transition-colors"
          >
            下载 {attachment.fileName}
          </a>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 创建占位文件**

```bash
# 创建一个小的 ZIP 占位文件
echo "placeholder" > "public/files/tool-v2.zip"

# 创建封面图目录
mkdir -p "public/images/blog/my-tool-release"
```

（QR 码图片在实际使用时替换为真实收款码图片。）

- [ ] **Step 3: 配置 next.config.mjs 让 public/files 中的文件可通过 URL 访问**

确保 `next.config.mjs` 中的配置不会禁止 `public/files/` 的静态文件服务（Next.js 默认允许）。无需额外配置。

- [ ] **Step 4: 验证**

```bash
npm run build
```

Expected: 构建成功。访问 `/blog/my-tool-release` 看到文章底部附件下载区。

- [ ] **Step 5: 手动测试下载流程**

1. `npm run dev` 启动
2. 访问 `http://localhost:3000/blog/my-tool-release`
3. 确认看到"💰 付费"标签和附件下载区
4. 点击 Stripe 按钮 → 跳转 Stripe 测试支付链接
5. 确认 `success_url` 回跳后显示下载按钮
6. 测试国内支付弹窗 → "我已支付" → localStorage 记录 → 显示下载按钮

---

### Task 8: 管理后台 (next-auth + 文章管理)

**Files:**
- Create: `lib/auth.ts`
- Create: `app/api/auth/[...nextauth]/route.ts`
- Create: `app/admin/login/page.tsx`
- Create: `app/admin/layout.tsx`
- Create: `app/admin/posts/page.tsx`
- Create: `app/admin/posts/[slug]/page.tsx`
- Create: `middleware.ts`

- [ ] **Step 1: 安装 next-auth**

```bash
npm install next-auth@beta
```

- [ ] **Step 2: 配置 auth**

```typescript
// lib/auth.ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        username: { label: '用户名', type: 'text' },
        password: { label: '密码', type: 'password' },
      },
      async authorize(credentials) {
        const username = process.env.AUTH_ADMIN_USERNAME;
        const passwordHash = process.env.AUTH_ADMIN_PASSWORD_HASH;

        if (
          credentials?.username === username &&
          // 生产环境应使用 bcrypt.compare，MVP 使用明文比较
          credentials?.password === passwordHash
        ) {
          return { id: '1', name: username as string };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
  },
});
```

- [ ] **Step 3: 创建 API 路由**

```typescript
// app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/lib/auth';
export const { GET, POST } = handlers;
```

- [ ] **Step 4: 创建中间件保护 admin 路由**

```typescript
// middleware.ts
export { auth as middleware } from '@/lib/auth';

export const config = {
  matcher: ['/admin/:path*'],
};
```

- [ ] **Step 5: 创建登录页**

```typescript
// app/admin/login/page.tsx
'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const result = await signIn('credentials', {
      username: (form.elements.namedItem('username') as HTMLInputElement).value,
      password: (form.elements.namedItem('password') as HTMLInputElement).value,
      redirect: false,
    });

    if (result?.error) {
      setError('用户名或密码错误');
    } else {
      router.push('/admin/posts');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-secondary)]">
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--surface-border)]">
        <h1 className="text-heading-2 text-[var(--text-primary)] mb-6">管理员登录</h1>

        {error && (
          <p className="mb-4 p-3 rounded-[var(--radius-sm)] bg-[var(--error)]/10 text-[var(--error)] text-sm">{error}</p>
        )}

        <div className="mb-4">
          <label className="block text-sm text-[var(--text-secondary)] mb-1">用户名</label>
          <input name="username" required className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--surface-border)] bg-[var(--bg-primary)] text-[var(--text-primary)]" />
        </div>

        <div className="mb-6">
          <label className="block text-sm text-[var(--text-secondary)] mb-1">密码</label>
          <input name="password" type="password" required className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--surface-border)] bg-[var(--bg-primary)] text-[var(--text-primary)]" />
        </div>

        <button type="submit" className="w-full px-6 py-2.5 rounded-[var(--radius-md)] bg-[var(--accent)] text-[var(--accent-foreground)] font-medium hover:bg-[var(--accent-hover)]">
          登录
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 6: 创建后台布局**

```typescript
// app/admin/layout.tsx
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-[var(--surface-border)] bg-[var(--bg-secondary)] p-6 hidden md:block">
        <h2 className="text-sm font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-6">管理后台</h2>
        <nav className="space-y-2">
          <Link href="/admin/posts" className="block px-3 py-2 rounded-[var(--radius-sm)] text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]">
            文章管理
          </Link>
          <a href="/" className="block px-3 py-2 rounded-[var(--radius-sm)] text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]">
            返回前台
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
```

- [ ] **Step 7: 创建文章管理列表页**

```typescript
// app/admin/posts/page.tsx
import { getPublishedPosts } from '@/lib/content';
import Link from 'next/link';

export default function AdminPostsPage() {
  const posts = getPublishedPosts();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-heading-2 text-[var(--text-primary)]">文章管理</h1>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 text-[var(--text-tertiary)]">
          <p>暂无文章</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--surface-border)] text-sm text-[var(--text-tertiary)]">
                <th className="py-3 pr-4">标题</th>
                <th className="py-3 pr-4">日期</th>
                <th className="py-3 pr-4">标签</th>
                <th className="py-3 pr-4">附件</th>
                <th className="py-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.slug} className="border-b border-[var(--surface-border)] text-sm">
                  <td className="py-3 pr-4 text-[var(--text-primary)] font-medium">{post.title}</td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)]">{new Date(post.date).toLocaleDateString('zh-CN')}</td>
                  <td className="py-3 pr-4 text-[var(--text-secondary)]">{post.tags?.join(', ')}</td>
                  <td className="py-3 pr-4">
                    {post.attachment ? (
                      <span className="text-[var(--accent)]">{post.attachment.fileName}</span>
                    ) : (
                      <span className="text-[var(--text-tertiary)]">—</span>
                    )}
                  </td>
                  <td className="py-3">
                    <Link href={`/admin/posts/${post.slug}`} className="text-[var(--accent)] hover:underline">
                      编辑
                    </Link>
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

- [ ] **Step 8: 创建文章编辑页**

```typescript
// app/admin/posts/[slug]/page.tsx
import { getPost, getAllPostSlugs } from '@/lib/content';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  return getAllPostSlugs();
}

export default function AdminPostEditPage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="text-heading-2 text-[var(--text-primary)] mb-6">编辑文章</h1>

      {/* 元数据预览卡片 */}
      <div className="space-y-4">
        <Field label="Slug" value={post.slug} />
        <Field label="标题" value={post.title} />
        <Field label="摘要" value={post.summary} />
        <Field label="发布日期" value={new Date(post.date).toLocaleDateString('zh-CN')} />
        <Field label="标签" value={post.tags?.join(', ') || '—'} />
        <Field label="状态" value={post.published ? '已发布' : '草稿'} />

        <div className="pt-4 border-t border-[var(--surface-border)]">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">附件信息</h3>
          {post.attachment ? (
            <div className="space-y-2">
              <Field label="文件名" value={post.attachment.fileName} />
              <Field label="价格" value={`${post.attachment.currency === 'CNY' ? '¥' : '$'}${post.attachment.price}`} />
              <Field label="描述" value={post.attachment.description || '—'} />
              <Field label="Stripe" value={post.attachment.stripePaymentLink ? '已配置' : '未配置'} />
              <Field label="国内支付" value={post.attachment.paymentChinaUrl ? '已配置' : '未配置'} />
            </div>
          ) : (
            <p className="text-sm text-[var(--text-tertiary)]">本文章无附件</p>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--surface-border)]">
          <p className="text-sm text-[var(--text-tertiary)]">
            💡 修改文章内容请编辑 <code className="px-1 py-0.5 rounded bg-[var(--bg-secondary)] text-xs">content/blog/{post.slug}.mdx</code> 文件后重新部署。
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block text-sm text-[var(--text-tertiary)] mb-1">{label}</label>
      <p className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm">{value}</p>
    </div>
  );
}
```

- [ ] **Step 9: 验证**

```bash
npm run build
```

Expected: 构建成功。访问 `/admin/login` 可登录，登录后跳转到文章管理页。

---

### Task 9: SEO & 性能优化

**Files:**
- Modify: `app/layout.tsx` (完善全局 SEO)
- Create: `app/sitemap.ts`
- Create: `app/feed.xml/route.ts`
- Create: `app/not-found.tsx`

- [ ] **Step 1: 完善全局 metadata（在 `app/layout.tsx` 中已基本覆盖，确认）**

verify that metadata in `app/layout.tsx` already includes:
```typescript
export const metadata: Metadata = {
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    type: 'website',
  },
};
```

- [ ] **Step 2: 生成 sitemap**

```typescript
// app/sitemap.ts
import { getPublishedPosts } from '@/lib/content';
import { siteConfig } from '@/config/site';

export default async function sitemap() {
  const posts = getPublishedPosts();
  const blogPosts = posts.map((post) => ({
    url: `${siteConfig.url}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    { url: siteConfig.url, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 1 },
    { url: `${siteConfig.url}/blog`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${siteConfig.url}/about`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.5 },
    ...blogPosts,
  ];
}
```

- [ ] **Step 3: 生成 RSS Feed**

```typescript
// app/feed.xml/route.ts
import { getPublishedPosts } from '@/lib/content';
import { siteConfig } from '@/config/site';

export async function GET() {
  const posts = getPublishedPosts();

  const items = posts.map((post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${siteConfig.url}/blog/${post.slug}</link>
      <description>${escapeXml(post.summary)}</description>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <guid>${siteConfig.url}/blog/${post.slug}</guid>
    </item>
  `).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(siteConfig.title)}</title>
    <link>${siteConfig.url}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
```

- [ ] **Step 4: 创建 404 页面**

```typescript
// app/not-found.tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <h1 className="text-6xl font-bold text-[var(--text-tertiary)] mb-4">404</h1>
      <p className="text-lg text-[var(--text-secondary)] mb-8">页面不存在</p>
      <Link href="/" className="px-6 py-2.5 rounded-[var(--radius-md)] bg-[var(--accent)] text-[var(--accent-foreground)] font-medium hover:bg-[var(--accent-hover)]">
        返回首页
      </Link>
    </div>
  );
}
```

- [ ] **Step 5: 运行 Lighthouse 检查**

```bash
npm run build
```

在浏览器中打开 `http://localhost:3000` 并使用 Chrome DevTools Lighthouse 检查每项得分。

修复低于 90 的项目。

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add SEO, sitemap, RSS feed, 404 page"
```

---

### Task 10: 部署上线

**Files:**
- Create: `vercel.json`（可选，如果需要特殊配置）
- Modify: `package.json` (添加 `vercel-build` script if needed)

- [ ] **Step 1: 确保构建通过**

```bash
npm run build
```

Expected: 构建成功，无错误。

- [ ] **Step 2: 推送代码到 GitHub**

```bash
git remote add origin https://github.com/yourname/your-repo.git
git push -u origin main
```

- [ ] **Step 3: 在 Vercel 中导入仓库**

- 登录 [vercel.com](https://vercel.com)
- Add New → Import Git Repository → 选择刚推送的仓库
- Framework Preset 自动识别为 Next.js
- 添加环境变量：
  - `AUTH_SECRET` → 生成随机密钥
  - `AUTH_ADMIN_USERNAME` → `admin`
  - `AUTH_ADMIN_PASSWORD_HASH` → 你的密码（MVP 阶段使用明文，后续使用 bcrypt hash）
  - `NEXT_PUBLIC_SITE_URL` → Vercel 分配的域名或自定义域名

- [ ] **Step 4: 部署**

点击 Deploy。等待构建完成。

- [ ] **Step 5: 端到端验证**

- [ ] 访问主页 `/` → 显示文章列表
- [ ] 访问文章详情 `/blog/hello-world` → 正常渲染
- [ ] 访问付费文章 `/blog/my-tool-release` → 附件区正常显示
- [ ] 访问 `/admin/login` → 登录页正常
- [ ] 登录后访问 `/admin/posts` → 文章列表正常
- [ ] 访问 `/feed.xml` → RSS 正常
- [ ] 访问 `/sitemap.xml` → sitemap 正常
- [ ] 访问不存在的页面 → 404 页正常

- [ ] **Step 6: 配置自定义域名（可选）**

在 Vercel 项目设置 → Domains 中添加域名，并按提示配置 DNS。

- [ ] **Step 7: Commit 并标记发布**

```bash
git add .
git commit -m "chore: configure Vercel deployment"
git tag v1.0.0
git push --tags
```

---

## 实施顺序总结

```
Task 1  (脚手架)              ─┐
                              ├─→ Task 2 (设计系统) ──→ Task 3 (布局壳)
Task 4  (内容查询层)           ┘         │
                                         ├─→ Task 5 (主页 & 博客列表)
                                         │         │
                                         │         └─→ Task 6 (文章详情 & MDX)
                                         │                   │
                                         │                   └─→ Task 7 (付费附件下载)
                                         │
                                         └─→ Task 8 (管理后台) ← 独立路径，可并行

Task 1-7 完成后 → Task 9 (SEO & 性能) → Task 10 (部署)
Task 8 与 Task 5-7 完全并行
```

---

## 自检清单

- [x] **Spec 覆盖**：实施规格文档中的每一节都有对应的实施任务
  - ADR 1-5 → Task 1 (contentlayer/theme/auth 配置)
  - 数据模型 Post + attachment → Task 4
  - 路由表 → Task 5, 6, 8
  - 组件树 → Task 3, 5, 6, 7
  - 设计 Token → Task 2
  - 附件下载流程 → Task 7
  - 后台管理 → Task 8
  - SEO → Task 9
  - 部署 → Task 10

- [x] **无占位符**：所有代码都是完整可执行的（ZIP 占位文件仅用于测试，实际替换为真实文件）

- [x] **类型一致性**：Post 模型中的 `attachment` 字段在 contentlayer config 中以扁平 `attachment_*` 字段定义，在 `lib/content.ts` 中通过 `normalizePost()` 组装为嵌套对象，消费端统一以 `post.attachment.fileName` 访问

- [x] **边界 & 错误覆盖**：
  - 空状态：Task 5 (PostList 空状态)、Task 8 (管理列表空状态)
  - 404 页：Task 9
  - 支付失败：Task 7 (Stripe 失败→页面不变，国内支付弹窗可取消)
  - 文件不存在：Task 7 (下载链接仍然显示，用户下载时浏览器报 404)
  - Lighthouse SEO：Task 9
