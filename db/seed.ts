export const defaultSettings: Record<string, string> = {
  site_name: 'NovaBlog',
  site_title: '独立开发者的技术博客',
  site_description: '记录工具开发、产品发布和独立创作过程中的经验。',
  site_author: 'NovaBlog',
  background_use_default: 'false',
  background_media_url: '/videos/site-background.mp4',
  page_about_title: '关于我',
  page_about_content: `欢迎来到我的博客。

这里主要记录三类内容：

- 产品与工具发布
- 技术实践和踩坑总结
- 独立开发过程中的思考

这个站点现在已经改成纯数据库驱动，文章和站点设置都通过后台统一维护。`,
  home_hero_kicker: 'A personal archive for products, notes and experiments',
  home_hero_cta_label: '阅读全部文章',
  home_hero_cta_secondary_label: '了解作者',
  home_hero_stat_posts_label: '文章总数',
  home_hero_stat_tags_label: '关注主题',
  home_hero_stat_latest_label: '最近更新',
  home_hero_lead_card_kicker: 'Lead note',
  home_hero_lead_card_desc: '首页不再只是文章列表，而是一个更明确表达写作方向、更新节奏和个人视角的入口。',
  home_hero_now_writing_kicker: 'Now writing about',
  home_hero_now_writing_topics: '["产品发布与迭代记录","独立开发工作流","工具设计与前端实现"]',
  home_hero_reader_exp_kicker: 'Reader experience',
  home_hero_reader_exp_desc: '鼠标经过时，卡片会出现轻微视差，既保留首页的克制感，也让首屏更愿意让人停留。',
  home_featured_kicker: 'Featured reading',
  home_featured_title: '值得先读的几篇文章',
  home_featured_cta: '查看归档',
  home_latest_kicker: 'Latest entries',
  home_latest_title: '持续更新的写作记录',
  home_sidebar_kicker: 'Why this homepage',
  home_sidebar_title: '更像成熟博客站，而不是默认模板',
  home_sidebar_desc: '这版首页把气质、内容入口和写作方向都放到了首屏。视觉上更有层次，信息上也更容易建立记忆点。',
  home_sidebar_item_1_label: '01',
  home_sidebar_item_1_desc: '毛玻璃导航与通透卡片，让首页更有质感，但不显得厚重。',
  home_sidebar_item_2_label: '02',
  home_sidebar_item_2_desc: '首屏加入轻微鼠标视差，让用户更愿意停留和探索。',
  home_sidebar_item_3_label: '03',
  home_sidebar_item_3_desc: '用中性冷灰和纸感背景替代高饱和渐变，让个人博客更耐看。',
};

export const defaultPosts = [
  {
    slug: 'hello-world',
    title: 'Hello World：我的第一篇博客文章',
    summary: '这是博客的第一篇文章，用来介绍站点定位，以及后续会持续记录的内容方向。',
    bodyMdx: `## 关于这个博客

这个站点是我作为独立开发者的个人博客。我会在这里分享：

- 技术实践和开发经验
- 独立开发中的思考和复盘
- 我正在构建的工具和产品

## 技术栈

现在这个博客已经改成纯数据库驱动，前台和后台使用同一套内容源。`,
    tags: JSON.stringify(['公告', '杂谈']),
    published: 1,
    featured: 1,
    coverImage: null,
    attachmentFileName: null,
    attachmentFilePath: null,
    attachmentFileSize: null,
    attachmentPrice: null,
    attachmentCurrency: 'CNY',
    attachmentDescription: null,
    attachmentStripeLink: null,
    attachmentChinaQr: null,
  },
  {
    slug: 'tool-pro-v2-release',
    title: 'Tool Pro v2.0 发布：跨平台效率工具升级',
    summary: '经过三个多月重构，Tool Pro v2.0 正式发布，带来更快性能和更完整的跨平台支持。',
    bodyMdx: `## 概览

Tool Pro v2.0 终于发布了。这次版本重点解决了旧版本在性能、扩展能力和跨平台体验上的问题。

## 这次更新包括

- 全新的插件系统
- 更快的启动速度和索引性能
- macOS、Windows、Linux 全平台支持
- 更清晰的设置面板和深色模式

## 附件说明

如果你购买附件，将得到正式版安装包、使用说明和示例配置文件。`,
    tags: JSON.stringify(['产品发布', '效率工具']),
    published: 1,
    featured: 1,
    coverImage: null,
    attachmentFileName: 'Tool-Pro-v2.0.zip',
    attachmentFilePath: '/files/tool-v2.zip',
    attachmentFileSize: 52428800,
    attachmentPrice: 29.9,
    attachmentCurrency: 'CNY',
    attachmentDescription: '包含安装包、使用指南 PDF 和示例配置文件。',
    attachmentStripeLink: 'https://buy.stripe.com/test_xxx',
    attachmentChinaQr: '/images/blog/my-tool-release/qrcode.png',
  },
];
