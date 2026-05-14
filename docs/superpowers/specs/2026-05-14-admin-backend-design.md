# 管理后台扩展 — 设计文档

> 基于博客项目的后台扩展设计，引入数据库实现完整的文章管理和站点配置功能。

| 项目 | 内容 |
|:---|:---|
| 基于 | blog 项目现有架构（Next.js 16 + Contentlayer + shadcn/ui） |
| 状态 | 待评审 |
| 目标 | 可编辑文章内容、管理站点配置的管理后台 |

---

## 1. 架构概览

### 1.1 混合架构原则

```
前台 (Public) ─── Contentlayer SSG ─── 读 MDX 文件 → 静态 HTML（不变）
                     ↑
后台 (Admin) ──── API Routes ──── Turso/SQLite DB（新增）
                     │
                     └──→ GitHub API → 同步生成 MDX 文件（保持 Git 历史）
```

### 1.2 核心原则

| 原则 | 说明 |
|:---|:---|
| **前台不改** | 保持 Contentlayer SSG，页面速度不变，SEO 不受影响 |
| **数据库持久** | 后台写入 Turso/SQLite 作为主要持久层 |
| **MDX 同步** | 保存时通过 GitHub API 同步生成/更新 MDX 文件，保持 Git 版本历史 |
| **配置实时生效** | 站点配置从 DB 读取，前台通过 SSR 实现实时生效 |

### 1.3 技术选型

| 组件 | 选择 | 理由 |
|:---|:---|:---|
| **数据库** | Turso (libSQL) | SQLite 兼容、Vercel Edge 可用、免运维；local dev 用 better-sqlite3 |
| **ORM** | Drizzle ORM | 轻量、类型安全、Turso 原生支持 |
| **文件存储** | Vercel Blob | 国内用 GitHub 仓库存储图片；附件直接部署为静态资源 |
| **Git 同步** | @vercel/blob + Octokit | 后台保存时触发 Git commit |

---

## 2. 数据库 Schema

### 2.1 settings 表

```sql
CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL  -- JSON 字符串，支持任意结构
);
```

预置配置项：

| key | value 示例 | 说明 |
|:---|:---|:---|
| `site_name` | `"DevBlog"` | 站点名称 |
| `site_title` | `"独立开发者的技术博客"` | 首页标题 |
| `site_description` | `"分享技术实践"` | 首页描述 |
| `site_url` | `"https://example.com"` | 部署域名 |
| `site_author` | `"开发者"` | 作者名 |
| `links_github` | `"https://github.com/..."` | GitHub 链接 |
| `links_twitter` | `"https://twitter.com/..."` | Twitter 链接 |
| `links_email` | `"..."` | 邮箱 |
| `nav_items` | `[{"label":"首页","href":"/"},...]` | 导航链接（JSON 数组） |

### 2.2 posts 表

```sql
CREATE TABLE posts (
  id            TEXT PRIMARY KEY,
  slug          TEXT UNIQUE NOT NULL,
  title         TEXT NOT NULL,
  summary       TEXT NOT NULL DEFAULT '',
  body_mdx      TEXT NOT NULL DEFAULT '',
  tags          TEXT NOT NULL DEFAULT '[]',     -- JSON array
  published     INTEGER NOT NULL DEFAULT 0,     -- 0/1
  featured      INTEGER NOT NULL DEFAULT 0,     -- 0/1
  cover_image   TEXT,
  created_at    TEXT NOT NULL,                   -- ISO date
  updated_at    TEXT NOT NULL,                   -- ISO date

  -- 附件字段（与 Contentlayer 扁平命名兼容）
  attachment_file_name    TEXT,
  attachment_file_path    TEXT,
  attachment_file_size    INTEGER,
  attachment_price        REAL,
  attachment_currency     TEXT DEFAULT 'CNY',
  attachment_description  TEXT,
  attachment_stripe_link  TEXT,
  attachment_china_qr     TEXT
);
```

---

## 3. API 路由

### 3.1 路由表

| 方法 | 路径 | 说明 | 认证 |
|:---|:---|:---|:---|
| `POST` | `/api/admin/posts` | 创建文章 | ✅ |
| `GET` | `/api/admin/posts` | 文章列表（分页 + 搜索） | ✅ |
| `GET` | `/api/admin/posts/[slug]` | 单篇文章 | ✅ |
| `PUT` | `/api/admin/posts/[slug]` | 更新文章 | ✅ |
| `DELETE` | `/api/admin/posts/[slug]` | 删除文章 | ✅ |
| `GET` | `/api/admin/settings` | 获取所有配置 | ✅ |
| `PUT` | `/api/admin/settings` | 更新配置 | ✅ |
| `POST` | `/api/admin/upload` | 上传图片/附件 | ✅ |

### 3.2 数据流示例（新建文章）

```
请求: POST /api/admin/posts { title, summary, body_mdx, tags, ... }

后端:
  1. 校验请求数据（slug 唯一性、必填字段）
  2. 写入 Turso 数据库
  3. 同步生成 MDX 文件（通过 GitHub API commit）
     → content/blog/<slug>.mdx
  4. 返回 { success: true, slug: "..." }

前台:
  - 下次构建时 Contentlayer 读取新 MDX 文件
  - 或通过 ISR revalidate 即时刷新
```

### 3.3 认证保护

所有 `/api/admin/*` 路由通过中间件和 API 内 session 校验两道保护：

```typescript
// middleware.ts — 路由级保护
export { auth as middleware } from '@/lib/auth';
export const config = { matcher: ['/admin/:path*'] };

// API 路由内 — 二次校验
import { auth } from '@/lib/auth';
export async function POST(req: Request) {
  const session = await auth();
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  // ...
}
```

---

## 4. Admin UI 页面

### 4.1 页面结构

```
/admin
├── /dashboard                 # 仪表盘（新增）
│   ├── 文章总数、已发布数、草稿数
│   ├── 最新文章列表
│   └── 快捷操作
├── /posts                     # 文章列表（增强）
│   ├── 搜索 + 筛选（标签/状态）
│   ├── 表格：标题 | 日期 | 状态 | 附件 | 操作
│   └── 新建按钮
├── /posts/new                 # 新建文章（新增）
│   ├── 标题 / Slug / 摘要
│   ├── MDX 正文（textarea）
│   ├── 标签（逗号分隔输入）
│   ├── 封面图 URL
│   ├── 发布/草稿开关
│   ├── 置顶开关
│   └── 附件配置区（文件名、价格、Stripe 链接、国内支付码）
├── /posts/[slug]/edit         # 编辑文章（新增）
│   └── 同新建，预填所有字段
├── /settings                  # 站点设置（新增）
│   ├── 基本信息
│   ├── 导航链接（动态增删行）
│   └── 社交链接
└── /login                     # 登录页（已有）
```

### 4.2 Admin Layout 增强

当前侧边栏只有 2 项，扩展为：

```
┌─ 管理后台 ─────────────┐
│ 📊 仪表盘              │
│ ✏️ 文章管理            │
│ ⚙️ 站点设置            │
│ ───────────────────── │
│ 🏠 返回前台            │
└────────────────────────┘
```

### 4.3 组件清单

| 组件 | 用途 | 技术 |
|:---|:---|:---|
| `DashboardPage` | 仪表盘统计 | shadcn Card + stat |
| `PostEditor` | 新建/编辑文章表单 | shadcn Input, Textarea, Switch |
| `SettingsPage` | 站点配置表单 | shadcn Input, dynamic field array |
| `PostList` | 文章列表（增强版） | 现有 + 搜索/筛选 |
| `LoginPage` | 登录 | 现有，不变 |
| `AdminLayout` | 后台布局（增强） | 现有 + 新导航项 |
| `FileUploader` | 图片/附件上传 | 拖拽 + 点击上传 |

### 4.4 MDX 编辑器策略

MVP 阶段使用简单 textarea + 预览：

```
┌──────────────────────────────────┐
│ [标题]                           │
├──────────────────────────────────┤
│ [摘要]                           │
├──────────────────────────────────┤
│ 正文 (textarea)                  │
│ 支持直接写 MDX 语法              │
│                                  │
│ ## 标题                          │
│ 正文内容 **加粗** `代码`          │
├──────────────────────────────────┤
│ [标签: 逗号分隔]    [发布 ☐]     │
│ ── 附件配置 (折叠) ──            │
│ [文件名] [价格] [Stripe 链接]     │
├──────────────────────────────────┤
│ [保存草稿]         [发布]        │
└──────────────────────────────────┘
```

---

## 5. 目录 & 文件变更

### 新增文件

```
blog/
├── db/
│   ├── schema.ts            # Drizzle schema 定义
│   ├── index.ts             # 数据库连接 + query helpers
│   └── seed.ts              # 初始数据导入脚本
├── app/api/admin/
│   ├── posts/
│   │   ├── route.ts         # POST + GET (list)
│   │   └── [slug]/route.ts  # GET + PUT + DELETE
│   └── settings/
│       └── route.ts         # GET + PUT
├── app/admin/
│   ├── dashboard/page.tsx   # 仪表盘
│   ├── posts/new/page.tsx   # 新建文章
│   └── settings/page.tsx    # 站点设置
├── components/admin/
│   ├── PostEditor.tsx       # 文章编辑器表单
│   └── SettingsForm.tsx     # 设置表单
└── lib/
    └── github.ts            # GitHub API 同步工具
```

### 修改文件

```
app/admin/layout.tsx          # 添加新导航项
app/admin/posts/page.tsx      # 改为从 DB 读取 + 搜索/筛选
app/admin/posts/[slug]/page.tsx  # 改为编辑模式（可写）
app/admin/login/page.tsx      # 适配 next-auth 最新 API
middleware.ts                  # 添加 API 路由保护
lib/auth.ts                   # 可选：添加 role 字段
config/site.ts                # 改为从 DB 读取（SSR fallback）
lib/content.ts                # 可选：添加 DB 查询支持
package.json                  # 新增依赖
.env.local                    # 新增环境变量
```

---

## 6. 实施阶段

### 阶段 0：数据库层（1-2 天）

依赖：无
产出：数据库可用，文章可读写

- [ ] 安装依赖：`turso` / `better-sqlite3` / `drizzle-orm` / `drizzle-kit`
- [ ] 创建 `db/schema.ts`（Drizzle schema）
- [ ] 创建 `db/index.ts`（连接 + query functions）
- [ ] 创建 `db/seed.ts`（导入现有 MDX 文章到 DB）
- [ ] 验证：`npm run db:push` 成功，数据可读写

### 阶段 1：API 路由（2 天）

依赖：阶段 0
产出：所有后台 API 可用

- [ ] 实现 `api/admin/posts` (POST + GET list)
- [ ] 实现 `api/admin/posts/[slug]` (GET + PUT + DELETE)
- [ ] 实现 `api/admin/settings` (GET + PUT)
- [ ] 实现 `api/admin/upload` (POST)
- [ ] 认证中间件保护所有 API 路由
- [ ] 验证：`curl` 测试所有 endpoint 正常

### 阶段 2：Admin UI 增强（2-3 天）

依赖：阶段 1
产出：完整的后台管理界面

- [ ] 安装更多 shadcn/ui 组件（Card, Switch, Select, Toast, Dialog）
- [ ] 增强 admin layout（侧边栏新增仪表盘/设置/修改密码）
- [ ] 实现 `PostEditor` 组件（新建 + 编辑复用）
- [ ] 实现 `/admin/posts/new` 页面
- [ ] 改造 `/admin/posts/[slug]` 为编辑模式（从只读 → 可写）
- [ ] 增强 `/admin/posts` 列表（搜索、筛选、分页）
- [ ] 实现 `SettingsForm` 组件
- [ ] 实现 `/admin/settings` 页面
- [ ] 实现 `/admin/dashboard` 页面
- [ ] 验证：完整的文章 CRUD 流程走通

### 阶段 3：GitHub 同步（1 天）

依赖：阶段 1
产出：保存文章自动同步到 MDX 文件

- [ ] 实现 `lib/github.ts`（Octokit commit 工具）
- [ ] 文章保存时触发 MDX 文件同步
- [ ] 文章删除时触发 MDX 文件删除
- [ ] 验证：后台编辑 → GitHub 出现对应 commit

### 阶段 4：前台整合 & 部署（1 天）

依赖：阶段 1-3
产出：前后台数据一致，可上线

- [ ] `config/site.ts` 改为优先从 DB 读取（SSR fallback 到静态值）
- [ ] 配置 Vercel Blob / GitHub token 环境变量
- [ ] 数据库迁移脚本 + CI 流程
- [ ] 端到端测试
- [ ] 部署

### 阶段依赖图

```
阶段 0 ── 阶段 1 ──┬── 阶段 2 ── 阶段 4
                   │
                   └── 阶段 3
```

**关键路径**：0 → 1 → 2 → 4
**可并行**：阶段 3（与阶段 2 并行）
**估计总工期**：7-9 天

---

## 7. 环境变量（新增）

```bash
# .env.local

# 数据库
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...

# GitHub API（MDX 文件同步）
GITHUB_TOKEN=ghp_...
GITHUB_REPO=username/repo
GITHUB_BRANCH=main

# Vercel Blob（图片/附件上传，可选）
BLOB_READ_WRITE_TOKEN=...
```

## 8. 异常处理

| 场景 | 处理 |
|:---|:---|
| 数据库连接失败 | API 返回 503，Admin UI 显示"服务暂不可用"提示 |
| Slug 重复 | 创建时检测，返回 409 + "slug 已被使用" |
| GitHub 同步失败 | 数据仍写入 DB，后台显示"MDX 同步失败"警告，不影响使用 |
| 文件上传超时 | 分块上传 + 重试机制，超时返回 408 |
| Session 过期 | API 返回 401，前端自动跳转登录页 |

---

> 评审通过后进入 Writing-Plans 阶段，产出逐文件实施计划。
