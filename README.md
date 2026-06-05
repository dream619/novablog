# DevBlog

一个基于 `Next.js 16 + SQLite + Drizzle + NextAuth` 的个人博客项目。

现在项目已经切换为纯数据库驱动：

- 前台文章列表、详情、RSS、Sitemap 全部读取 SQLite
- 后台文章新建、编辑、发布也直接写入 SQLite
- 不再依赖 MDX / Contentlayer 作为内容源

## 功能

- 博客首页、文章列表、文章详情
- 文章后台管理
- 站点设置管理
- About 页面数据库化
- 付费附件展示与解锁下载
- 基础 SEO：`robots.txt`、`sitemap.xml`、`feed.xml`

## 技术栈

- `Next.js 16`
- `React 19`
- `better-sqlite3`
- `drizzle-orm`
- `next-auth`
- `react-markdown`
- `Tailwind CSS`

## 本地运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm start
```

## 环境变量

在 `.env.local` 中至少配置：

```bash
AUTH_SECRET=your-secret
AUTH_ADMIN_USERNAME=admin
AUTH_ADMIN_PASSWORD_HASH=your-password-or-bcrypt-hash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

说明：

- `AUTH_ADMIN_PASSWORD_HASH` 支持 bcrypt hash
- 如果当前值不是 bcrypt 格式，也兼容明文比较，方便本地迁移

## 数据说明

- 数据库文件位置：`data/blog.db`
- 文章正文存储在数据库中，后台使用 Markdown 编辑
- 项目首次启动时，会自动写入默认站点设置和两篇示例文章

## 目录

```text
app/                Next.js 页面与 API
components/         组件
config/             默认站点配置
data/               SQLite 数据文件
db/                 数据库 schema 与初始化
lib/                认证、配置加载、内容查询
public/files/       附件文件
```
## Deploy

<img width="950" height="1296" alt="eda83d71cc10c03c2707d5af0eb70f45" src="https://github.com/user-attachments/assets/8495bef7-db8c-4bd9-9808-c5aa76203787" />

This project supports a deploy-branch release flow:

1. Build release artifact locally: `npm run release:build`
2. Publish artifact to GitHub deploy branch: `npm run release:publish`
3. On the server, pull deploy branch and extract artifact with `scripts/server/deploy-release.sh`

See [docs/deploy-release.md](C:/Users/Administrator/Desktop/Desktop/blog/docs/deploy-release.md) for details.
