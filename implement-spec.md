# 个人博客 & 付费附件下载 — 实施规格文档

> 本文件将原始 PRD 转化为可直接实施的工程规格。

| 项目 | 内容 |
|:---|:---|
| 基于 | pro.txt PRD v1.0（已移除商城模块） |
| 状态 | 待评审 |
| 目标 | 单人可执行的、无歧义的实施蓝图 |

---

## 目录

1. [架构决策记录 (ADR)](#1-架构决策记录-adr)
2. [核心数据模型](#2-核心数据模型)
3. [路由 & 数据获取策略](#3-路由--数据获取策略)
4. [组件树 & 文件结构](#4-组件树--文件结构)
5. [设计 Token 系统](#5-设计-token-系统)
6. [实施阶段（依赖驱动的任务图）](#6-实施阶段依赖驱动的任务图)
7. [环境 & 部署配置清单](#7-环境--部署配置清单)
8. [内容策略框架](#8-内容策略框架)
9. [异常状态 & 边界情况清单](#9-异常状态--边界情况清单)
10. [附录：与原始 PRD 的差异说明](#10-附录与原始-prd-的差异说明)

---

## 1. 架构决策记录 (ADR)

### ADR-001：内容层方案

| 项目 | 决策 |
|:---|:---|
| 选择 | **Contentlayer 2**（基于 Markdown/MDX 文件） |
| 理由 | 不需要数据库即可上线；编译期生成类型安全的静态内容；博客文章统一为文件管理 |
| 放弃 | **Prisma + SQLite** — 不支持 Vercel 无状态部署，增加不必要的 ORM 维护成本 |
| 替代方案 | MDX 本地加载器（自定义 loader），若 Contentlayer 维护状态不稳定 |

### ADR-002：数据 & 文件存储方案

| 项目 | 决策 |
|:---|:---|
| **文章内容** | 本地 `content/blog/` 目录下的 `.mdx`/`.md` 文件，Contentlayer 编译 |
| **图片资源** | 本地 `public/images/blog/`（开发期）→ Vercel Blob（生产期） |
| **附件文件** | 本地 `public/files/` 目录（开发期）；生产期直接部署为静态资源 |
| **后台写入** | 内容通过 Git 提交，后台仅作为预览和元数据编辑界面 |

### ADR-003：构建策略

| 路由 | 策略 | 原因 |
|:---|:---|:---|
| `/`（主页） | **SSG** | 内容变更频率低 |
| `/blog`（列表） | **SSG** | 静态列表 |
| `/blog/[slug]` | **SSG + generateStaticParams** | 每篇文章独立页面 |
| `/admin/*` | **CSR + Client Components** | 需要认证和实时交互 |

### ADR-004：认证方案

| 项目 | 决策 |
|:---|:---|
| 选择 | **next-auth v5** + Credentials Provider |
| 覆盖范围 | 仅 `/admin/*` 路由受保护 |
| Token 策略 | next-auth 内置 session (JWT)，无需自行管理 |
| 单用户配置 | `AUTH_SECRET` + 硬编码管理员凭据（环境变量），MVP 不开放注册 |

### ADR-005：支付集成（附件下载）

| 项目 | 决策 |
|:---|:---|
| MVP 方案 | **Stripe Payment Link** — 文章详情页嵌入购买按钮，跳转外链 |
| 购买后下载 | Payment Link 的 `success_url` 带回 `?paid=1` 参数 → 页面显示下载按钮 |
| 文件保护 | 文件存储在 `public/files/`（不对外暴露路径）；仅通过页面条件渲染提供下载链接 |
| 国内支付 | **爱发电** 链接 / 微信收款码弹窗，用户手动确认已支付后显示下载链接 |

---

## 2. 核心数据模型

### 2.1 Post（博客文章 — 唯一核心实体）

```typescript
// content/blog/*.mdx frontmatter
interface Post {
  // 必填
  slug: string;            // URL 标识
  title: string;           // 文章标题
  summary: string;         // 摘要（列表 & SEO，<120 chars）
  date: string;            // 发布日期 ISO
  tags: string[];          // 标签
  published: boolean;      // 是否发布

  // 可选
  featured?: boolean;      // 是否置顶
  coverImage?: string;     // 封面图路径 /images/blog/<slug>/cover.png
  readingTime?: number;    // Contentlayer 自动计算

  // 附件下载（可选 — 有此项即为付费文章）
  attachment?: {
    fileName: string;      // 下载时显示的文件名："Tool-v2.0.zip"
    filePath: string;      // 实际文件路径："/files/tool-v2.zip"
    fileSize: number;      // 文件大小（字节），页面显示用
    price: number;         // 价格
    currency: 'USD' | 'CNY';
    description?: string;  // 附件说明："内含程序安装包 + 使用指南 PDF"
    stripePriceId?: string; // Stripe Payment Link 的 price_id
    stripePaymentLink?: string; // 完整 Stripe Payment Link URL
    paymentChinaUrl?: string;   // 国内支付链接/收款码图片路径
  };
}
```

> **设计说明**：`attachment` 是 `Post` 的可选嵌套字段。没有 `attachment` 的文章是免费文章；有 `attachment` 的文章自动在详情页底部显示"购买下载"区域。

### 2.2 SiteConfig（站点配置）

```typescript
// config/site.ts
interface SiteConfig {
  name: string;            // 站点名称，显示在 Logo 处
  title: string;           // 首页标题（SEO）
  description: string;     // 首页描述（SEO）
  url: string;             // 部署域名
  author: string;
  links: {
    github?: string;
    twitter?: string;
    email?: string;
  };
  nav: Array<{
    label: string;
    href: string;
  }>;
}
```

---

## 3. 路由 & 数据获取策略

### 3.1 路由表

| 路径 | 页面 | 策略 | 数据源 |
|:---|:---|:---|:---|
| `/` | 主页 — 博客首页（精选/最新文章） | SSG | `getFeaturedPosts()`, `getRecentPosts()` |
| `/blog` | 博客列表（分页） | SSG | `getPaginatedPosts(page)` |
| `/blog/[slug]` | 文章详情 + 附件下载区 | SSG | `getPost(slug)` |
| `/about` | 关于页 | SSG | 静态 MDX |
| `/admin/login` | 管理员登录 | CSR | next-auth |
| `/admin/posts` | 文章管理（列表 + 编辑表单） | CSR (protected) | — |

### 3.2 数据获取函数

```typescript
// lib/content.ts
import { allPosts } from 'contentlayer/generated';

// 所有已发布文章，按日期降序
const publishedPosts = () =>
  allPosts.filter(p => p.published).sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

// 主页：置顶 + 最新
export function getHomePosts() {
  const all = publishedPosts();
  return {
    featured: all.filter(p => p.featured),
    recent: all.slice(0, 6),
  };
}

// 博客列表：分页
export function getPaginatedPosts(page = 1, pageSize = 10) {
  const all = publishedPosts();
  return {
    posts: all.slice((page - 1) * pageSize, page * pageSize),
    total: all.length,
    totalPages: Math.ceil(all.length / pageSize),
  };
}

// 单篇文章
export function getPost(slug: string) {
  return allPosts.find(p => p.slug === slug && p.published) ?? null;
}

// 带附件的文章列表（用于"付费内容"角标）
export function getPostsWithAttachment() {
  return publishedPosts().filter(p => p.attachment);
}
```

---

## 4. 组件树 & 文件结构

### 4.1 文件结构

```
blog/
├── content/
│   ├── blog/                       # 文章源文件
│   │   ├── hello-world.mdx
│   │   └── my-tool-release.mdx
│   └── pages/
│       └── about.mdx
│
├── public/
│   ├── files/                      # 附件文件（不可直接链接）
│   │   └── tool-v2.zip
│   └── images/blog/
│       └── my-tool-release/
│           └── cover.png
│
├── config/
│   └── site.ts
│
├── lib/
│   ├── content.ts                  # 内容查询函数
│   ├── utils.ts                    # 工具函数
│   └── auth.ts                     # next-auth 配置
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx              # 导航栏
│   │   ├── Footer.tsx
│   │   └── MobileNav.tsx           # 移动端抽屉菜单
│   │
│   ├── blog/
│   │   ├── PostCard.tsx            # 文章卡片（含"付费"角标）
│   │   ├── PostList.tsx            # 文章列表容器
│   │   ├── PostMeta.tsx            # 日期/阅读时间/标签
│   │   ├── PostContent.tsx         # MDX 渲染器
│   │   └── PostAttachment.tsx      # ▸ 附件下载区（核心新组件）
│   │
│   ├── ui/                         # shadcn/ui 基础组件
│   ├── ThemeToggle.tsx             # 暗黑模式切换
│   └── SearchBar.tsx               # 文章搜索
│
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    # 博客首页
│   ├── blog/
│   │   ├── page.tsx                # 文章列表
│   │   └── [slug]/page.tsx         # 文章详情 + 附件下载
│   ├── admin/
│   │   ├── login/page.tsx
│   │   ├── layout.tsx              # 后台布局（auth 检查）
│   │   └── posts/
│   │       ├── page.tsx            # 文章列表管理
│   │       └── [slug]/page.tsx     # 单篇文章编辑
│   └── api/
│       └── auth/[...nextauth]/
│
├── styles/
│   └── globals.css
│
├── contentlayer.config.ts
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

### 4.2 PostAttachment 组件设计

这是本项目的核心交互组件，负责"付费下载"流程：

```
<PostAttachment>
  ├── 附件信息区
  │   ├── 文件名（显示给用户）
  │   ├── 文件大小（自动格式化 KB/MB）
  │   └── 附件描述
  │
  ├── 支付选择区
  │   ├── [境外支付] → 跳转 Stripe Payment Link
  │   │     success_url = /blog/[slug]?paid=1
  │   └── [国内支付] → 显示收款码弹窗
  │         + "我已支付" 按钮 → localStorage.set('paid_'+slug, true)
  │
  └── 下载触发区（条件渲染）
      ├── 未支付 → 显示价格 + [购买]按钮
      ├── 已支付（query param or localStorage）→ 显示 [下载] 按钮
      ├── 下载中 → 显示进度/loading
      └── 下载完成 → "已下载" 提示
```

**组件状态机**：

```
[初始] → 显示价格 + 支付按钮
  ↓ 用户点击购买 → 跳转 Stripe
  ↓ Stripe 回跳 (?paid=1) → 检测到 paid 参数
[已解锁] → 显示下载按钮
  ↓ 点击下载 → a href /files/xxx.zip download
[已完成]
```

**国内支付流程**（无 Stripe 回跳的情况）：
```
[初始] → 显示收款码 + "我已支付" 按钮
  ↓ 用户扫码支付
  ↓ 点击"我已支付"
[已解锁] → localStorage 记录 paid_{slug}=true → 显示下载按钮
```

### 4.3 组件树 — 文章详情页

```
<RootLayout>
  <Header />
  <main>
    <PostPage>                    # Server Component (SSG)
      <article>
        <h1>{title}</h1>
        <PostMeta date readingTime tags />
        <PostContent>             # MDX body 渲染
          {/* MDX 内容：正文、代码块、图片等 */}
        </PostContent>
      </article>

      {attachment && (
        <PostAttachment>          # Client Component (交互)
          <p>📎 {fileName} ({fileSize})</p>
          <p>{description}</p>
          <div class="payment-section">
            {/* 未支付: 显示价格和支付按钮 */}
            {/* 已支付: 显示下载按钮 */}
          </div>
        </PostAttachment>
      )}
    </PostPage>
  </main>
  <Footer />
</RootLayout>
```

---

## 5. 设计 Token 系统

### 5.1 色彩系统

```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --surface: #ffffff;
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
}

.dark {
  --bg-primary: #0a0a0f;
  --bg-secondary: #12121a;
  --surface: #1a1a2e;
  --surface-border: #2d2d44;
  --text-primary: #e8e8f0;
  --text-secondary: #a0a0b8;
  --text-tertiary: #6c6c88;
  --accent: #818cf8;
  --accent-hover: #6366f1;
}
```

### 5.2 字体层级

```js
// tailwind.config.ts 扩展
fontSize: {
  'display': ['2.5rem', { lineHeight: '1.15', fontWeight: '700' }],
  'heading1': ['2rem',   { lineHeight: '1.25', fontWeight: '700' }],
  'heading2': ['1.5rem', { lineHeight: '1.3',  fontWeight: '600' }],
  'heading3': ['1.25rem',{ lineHeight: '1.4',  fontWeight: '600' }],
  'body':     ['1rem',   { lineHeight: '1.7' }],
  'body-sm':  ['0.875rem',{ lineHeight: '1.5' }],
}
```

### 5.3 间距 & 圆角

| Token | 值 | 场景 |
|:---|:---|:---|
| `--radius-sm` | 6px | 标签、小按钮 |
| `--radius-md` | 10px | 卡片 |
| `--radius-lg` | 16px | 大卡片、弹窗 |
| `--space-xs` | 4px | 极小间距 |
| `--space-sm` | 8px | 组件内间距 |
| `--space-md` | 16px | 组件间距 |
| `--space-lg` | 24px | 区块间距 |
| `--space-xl` | 48px | 页面大区块 |

---

## 6. 实施阶段（依赖驱动的任务图）

### 阶段 0：项目脚手架（1 天）

```
依赖：无
产出：可访问的空白 Next.js 站点
```

- [ ] `npx create-next-app@latest`（App Router、TypeScript、Tailwind）
- [ ] 安装 Contentlayer 并配置 `contentlayer.config.ts`
- [ ] 安装 `shadcn/ui` 并配置 `components.json`
- [ ] 配置 `tsconfig.json` 路径别名 `@/`
- [ ] 创建 `config/site.ts` 基础配置
- [ ] 创建 `lib/utils.ts`（cn() 工具函数）
- [ ] 验证：`npm run dev` + `npm run build` 通过

### 阶段 1：设计系统 & 布局壳（2 天）

```
依赖：阶段 0
产出：全局样式生效、Header/Footer 可见、暗黑模式可切换
```

- [ ] 实现 `styles/globals.css` — CSS 变量 + Tailwind 扩展
- [ ] 实现 `ThemeProvider` 上下文（next-themes 或手写）
- [ ] 创建 `ThemeToggle`（太阳/月亮切换）
- [ ] 创建 `Header`（Logo + 导航链接 + ThemeToggle）
- [ ] 创建 `MobileNav`（抽屉菜单）
- [ ] 创建 `Footer`
- [ ] 创建 `RootLayout` 集成 Header/Footer
- [ ] 验证：骨架可见，暗黑切换流畅

### 阶段 2：博客模块（3-4 天）

```
依赖：阶段 1
产出：博客首页 + 文章列表 + 文章详情可访问
```

- [ ] 创建 `content/blog/` 下 3-5 篇示例 `.mdx` 文件（含 1 篇带付费附件）
- [ ] 实现 `lib/content.ts` 数据查询
- [ ] 实现 `PostCard`（含"付费"角标：`attachment ? '💰' : ''`）
- [ ] 实现 `PostList` + 分页
- [ ] 实现 `/` 主页（置顶文章 + 最新文章列表）
- [ ] 实现 `/blog` 列表页
- [ ] 实现 `PostContent`（MDX 渲染 + 代码高亮 `rehype-pretty-code`）
- [ ] 实现 `/blog/[slug]` 详情页
- [ ] 验证：build 后文章列表 + 详情页正常渲染

### 阶段 3：付费附件下载（2-3 天）

```
依赖：阶段 2（文章详情页已可访问）
产出：用户可在含附件的文章底部完成购买 → 下载
```

- [ ] 将示例附件文件放入 `public/files/`
- [ ] 实现 `PostAttachment` 组件（见 4.2 节设计）
  - [ ] 附件信息展示（文件名、大小、描述）
  - [ ] 价格展示 + 购买按钮（跳转 Stripe Payment Link）
  - [ ] `?paid=1` 参数检测 → 显示下载链接
  - [ ] 国内支付：收款码弹窗 + "我已支付" + localStorage 记录
- [ ] 在 `PostPage` 中集成 `PostAttachment`（有 `attachment` 字段时渲染）
- [ ] 配置 Stripe Payment Link `success_url` = `{SITE_URL}/blog/{slug}?paid=1`
- [ ] 验证：购买流程走通，附件可下载

### 阶段 4：管理后台（2-3 天）

```
依赖：阶段 0（独立路径）
产出：管理员可登录、查看文章列表、编辑文章元数据
```

- [ ] 配置 `next-auth`（Credentials Provider + 环境变量）
- [ ] 创建 `/admin/login` 登录页
- [ ] 创建中间件保护 `/admin/*`
- [ ] 创建 `/admin/layout.tsx`（侧边栏导航 + 登出）
- [ ] 创建 `/admin/posts/page.tsx`（文章列表 + 搜索筛选）
- [ ] 创建 `/admin/posts/[slug]/page.tsx`（编辑文章元数据 + 附件配置）

> **MVP 说明**：后台为"预览优先"模式。编辑表单修改的是前端显示的元数据，实际内容仍需通过 Git 提交 MDX 文件。后台可提供"复制 MDX 模板"功能方便新建文章。

- [ ] 验证：登录正常、文章列表可浏览、编辑表单可修改显示数据

### 阶段 5：SEO & 性能（2 天）

```
依赖：阶段 2、3
产出：Lighthouse > 90
```

- [ ] 添加 `generateMetadata()` 到所有页面（Open Graph）
- [ ] 生成 `rss.xml` + `sitemap.xml`
- [ ] 图片优化（next/image + WebP）
- [ ] 添加 JSON-LD 结构化数据（BlogPosting）
- [ ] Lighthouse 测试并修复 < 90 的项目
- [ ] 验证：Lighthouse 每项 > 90

### 阶段 6：部署上线（0.5 天）

```
依赖：阶段 0-5
产出：站点在 Vercel 可公开访问
```

- [ ] 推送代码到 GitHub 仓库
- [ ] 连接 Vercel 自动部署
- [ ] 配置环境变量
- [ ] 配置自定义域名（可选）
- [ ] 端到端验证所有路由
- [ ] 上线

### 阶段依赖图

```
阶段 0 ── 阶段 1 ──┬── 阶段 2 ──┬── 阶段 5 ── 阶段 6
                   │            │
                   │            └── 阶段 3
                   │
                   └── 阶段 4（独立路径，可并行）
```

**关键路径**：0 → 1 → 2 → 3 → 5 → 6
**可并行**：阶段 4（与阶段 2-3 完全并行）
**预估总工期**：10-14 天

---

## 7. 环境 & 部署配置清单

### 7.1 环境变量

```bash
# .env.local
AUTH_SECRET=your-secret-key
AUTH_ADMIN_USERNAME=admin
AUTH_ADMIN_PASSWORD_HASH=<bcrypt hash>
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Stripe（附件付费使用）
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

### 7.2 Vercel 部署

| 项目 | 配置 |
|:---|:---|
| Framework | Next.js |
| Build Command | `npm run build` |
| Node Version | 20.x |
| Environment Variables | 生产环境值同上 |

### 7.3 脚本

```jsonc
// package.json
{
  "scripts": {
    "dev": "next dev",
    "build": "contentlayer build && next build",
    "start": "next start",
    "lint": "next lint",
    "postinstall": "contentlayer build"
  }
}
```

---

## 8. 内容策略框架

### 8.1 内容类型

| 类型 | 频率 | 目的 |
|:---|:---|:---|
| 技术教程 + 免费附件 | 每月 2-3 篇 | SEO 引流，建立品牌 |
| 工具发布 + 付费附件 | 每个新工具发布时 | 变现 |
| 独立开发者经验 | 每月 1 篇 | 建立个人品牌 |

### 8.2 付费附件定价策略建议

| 附件类型 | 建议价格 |
|:---|:---|
| 源代码 / 模板 | ¥19.9 - ¥49.9 |
| 完整应用安装包 | ¥29.9 - ¥99.9 |
| 电子书 / 教程 PDF | ¥9.9 - ¥39.9 |

### 8.3 内容更新工作流

```
本地写 MDX → npm run build → git push → Vercel 自动部署
```

---

## 9. 异常状态 & 边界情况清单

### 9.1 各页面异常状态

| 页面 | 空状态 | 加载态 | 错误态 | 边界情况 |
|:---|:---|:---|:---|:---|
| **主页** | "还没有文章" + 订阅引导 | 骨架屏 | "加载失败" + 重试 | 超过 10 篇文章分页 |
| **博客列表** | "还没有文章" + RSS | 骨架屏 | "加载失败" | 标题过长截断... |
| **文章详情** | — | MDX 骨架屏 | 404 页 | 代码块水平滚动；图片加载失败 fallback |
| **附件下载区** | — | 按钮 loading | "支付链接失效，请联系作者" | 文件不存在 → 提示"文件已下架"；已支付但文件丢失 → 联系作者 |
| **管理后台** | "暂无文章" + 新建引导 | Loading 遮罩 | "Session 过期，重新登录" | 未登录自动跳转 /admin/login |
| **全局 404** | 自定义 404 + 返回主页 | — | — | — |

### 9.2 附件下载流程图（含异常路径）

```
用户点击 [购买 ¥29.9]
  ├─ Stripe 支付成功 → success_url 跳回 ?paid=1
  │   ├─ 文件存在 → 显示下载按钮
  │   └─ 文件不存在 → 显示 "文件已下架，请联系作者"
  │
  └─ 用户关闭支付/支付失败
      └─ 页面回到初始状态，价格按钮不变

用户点击 [我已支付]（国内支付）
  ├─ 文件存在 → localStorage 记录 → 显示下载按钮
  └─ 文件不存在 → 提示 "文件已下架"
```

### 9.3 通用兜底

```
加载态：shadcn/ui Skeleton，保持布局不抖动
错误态：toast 通知（Sonner）+ 静默重试 1 次
空状态：插画 + 描述文字 + 引导按钮
```

---

## 10. 附录：与原始 PRD 的差异说明

| 原始 PRD v1.0 | 本版本 | 理由 |
|:---|:---|:---|
| 三个核心模块：项目导航 + 博客 + 商城 | **一个核心模块**：博客 + 附件付费下载 | 简化 MVP，减少 60%+ 开发量 |
| Project/Product 两个独立数据模型 | **单一 Post 模型**，attachment 作为可选嵌套字段 | 一个模型管所有内容 |
| 商品详情页（大图轮播 + FAQ + 版本历史） | 博客文章详情 + 底部附件下载区 | 复用博客渲染管线，无需新页面 |
| 项目管理后台 | 仅文章管理后台 | 移除一套 CRUD |
| Stripe 独立产品管理 | Stripe Payment Link 直接嵌入文章 | 无需同步商品数据到 Stripe |
| 30 天 / 8 阶段 | **10-14 天 / 6 阶段** | 范围缩减带来的工期减半 |
| Bento 项目网格主页 | 博客首页（置顶 + 最新文章列表） | 无需自定义网格布局 |

---

> **下一步：** 请在评审后告知是否需要调整。确认后我在 Writing-Plans 阶段产出逐文件的任务分解。
