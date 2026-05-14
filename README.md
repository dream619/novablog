# DevBlog — 个人博客 & 付费附件下载

基于 **Next.js 16 + Contentlayer + Tailwind CSS** 构建的个人博客站点，支持文章发布和付费附件下载功能。

## 功能特性

- 📝 **博客系统** — MDX 驱动的内容管理，支持代码高亮、图片、标签
- 💰 **付费附件下载** — Stripe 境外支付 + 国内扫码支付，购买后解锁下载
- 🔐 **管理后台** — next-auth 登录保护，文章列表与元数据管理
- 🌙 **暗黑模式** — 跟随系统自动切换，支持手动切换
- 📡 **SEO 优化** — sitemap.xml、RSS Feed、Open Graph 元数据
- ⚡ **全站 SSG** — 静态生成，极速加载

## 快速开始

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 构建
npm run build

# 启动生产模式
npm start
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

## 目录结构

```
content/blog/         # 博客文章（MDX 源文件）
content/pages/        # 静态页面（关于等）
public/files/         # 付费附件文件
public/images/        # 图片资源
components/           # React 组件
app/                  # Next.js App Router 页面
lib/                  # 工具函数和配置
config/               # 站点配置
```

## 写新文章

1. 在 `content/blog/` 下创建 `.mdx` 文件
2. 添加 frontmatter（标题、日期、标签等）
3. 如需付费下载，添加 `attachment_*` 字段
4. 运行 `npm run build` 生成静态页面
5. 推送到 GitHub，Vercel 自动部署

## 部署

连接 Vercel 后设置以下环境变量：

| 变量 | 说明 |
|:---|:---|
| `AUTH_SECRET` | next-auth 加密密钥 |
| `AUTH_ADMIN_USERNAME` | 管理员用户名 |
| `AUTH_ADMIN_PASSWORD_HASH` | 管理员密码 |
| `NEXT_PUBLIC_SITE_URL` | 站点域名 |

## 技术栈

- **框架**: Next.js 16 (App Router)
- **内容层**: Contentlayer 2 (MDX)
- **样式**: Tailwind CSS v3 + shadcn/ui
- **认证**: next-auth v5 (Credentials Provider)
- **支付**: Stripe Payment Link
- **部署**: Vercel
