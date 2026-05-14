import 'server-only';

import { unstable_noStore as noStore } from 'next/cache';

import { siteConfig, type SiteConfig } from '@/config/site';
import { getDb, schema } from '@/db';

export interface HomeConfig {
  hero: {
    kicker: string;
    ctaLabel: string;
    ctaSecondaryLabel: string;
    statPostsLabel: string;
    statTagsLabel: string;
    statLatestLabel: string;
    leadCardKicker: string;
    leadCardDesc: string;
    nowWritingKicker: string;
    nowWritingTopics: string[];
    readerExpKicker: string;
    readerExpDesc: string;
  };
  featured: {
    kicker: string;
    title: string;
    cta: string;
  };
  latest: {
    kicker: string;
    title: string;
  };
  sidebar: {
    kicker: string;
    title: string;
    desc: string;
    items: Array<{ label: string; desc: string }>;
  };
}

export async function getSiteConfig(): Promise<SiteConfig> {
  noStore();
  try {
    const db = getDb();
    const rows = db.select().from(schema.settings).all();
    const map: Record<string, string> = {};

    rows.forEach((row) => {
      map[row.key] = row.value;
    });

    return {
      name: map.site_name || siteConfig.name,
      title: map.site_title || siteConfig.title,
      description: map.site_description || siteConfig.description,
      url: map.site_url || siteConfig.url,
      author: map.site_author || siteConfig.author,
      background: {
        useDefault: map.background_use_default ? map.background_use_default === 'true' : siteConfig.background.useDefault,
        mediaUrl: map.background_media_url || siteConfig.background.mediaUrl,
      },
      links: {
        github: map.links_github || siteConfig.links.github,
        twitter: map.links_twitter || siteConfig.links.twitter,
        email: map.links_email || siteConfig.links.email,
      },
      nav: map.nav_items ? JSON.parse(map.nav_items) : siteConfig.nav,
    };
  } catch {
    return siteConfig;
  }
}

export async function getHomeConfig(): Promise<HomeConfig> {
  noStore();
  try {
    const db = getDb();
    const rows = db.select().from(schema.settings).all();
    const map: Record<string, string> = {};

    rows.forEach((row) => {
      map[row.key] = row.value;
    });

    let nowWritingTopics: string[] = [];
    try {
      const raw = map.home_hero_now_writing_topics || '["产品发布与迭代记录","独立开发工作流","工具设计与前端实现"]';
      nowWritingTopics = JSON.parse(raw);
      if (!Array.isArray(nowWritingTopics)) nowWritingTopics = [];
    } catch {
      nowWritingTopics = [];
    }

    return {
      hero: {
        kicker: map.home_hero_kicker || '产品 ｜ 工具 ｜ 创作',
        ctaLabel: map.home_hero_cta_label || '浏览全部文章',
        ctaSecondaryLabel: map.home_hero_cta_secondary_label || '关于作者',
        statPostsLabel: map.home_hero_stat_posts_label || '累计文章',
        statTagsLabel: map.home_hero_stat_tags_label || '关注主题',
        statLatestLabel: map.home_hero_stat_latest_label || '最近更新',
        leadCardKicker: map.home_hero_lead_card_kicker || '站点介绍',
        leadCardDesc: map.home_hero_lead_card_desc || '这里记录了我从 0 到 1 构建产品的过程——从想法到落地，从发布到迭代。不只是技术分享，更是产品思维的完整记录。',
        nowWritingKicker: map.home_hero_now_writing_kicker || '当前关注的方向',
        nowWritingTopics,
        readerExpKicker: map.home_hero_reader_exp_kicker || '关于这个博客',
        readerExpDesc: map.home_hero_reader_exp_desc || '这是一个独立开发者的产品博客。每一篇文章都围绕我实际构建的产品和工具展开，记录从想法到上线的完整旅程。',
      },
      featured: {
        kicker: map.home_featured_kicker || '推荐阅读',
        title: map.home_featured_title || '值得一读的产品笔记',
        cta: map.home_featured_cta || '查看全部',
      },
      latest: {
        kicker: map.home_latest_kicker || '最新作品',
        title: map.home_latest_title || '产品与创作的最新动态',
      },
      sidebar: {
        kicker: map.home_sidebar_kicker || '关于这个站',
        title: map.home_sidebar_title || '独立开发者的产品记录',
        desc: map.home_sidebar_desc || '这个博客是我作为独立开发者，记录产品构建过程的场所。你可以在这里找到产品发布公告、技术实现细节、工具设计思路，以及独立开发的一手经验。',
        items: [
          { label: map.home_sidebar_item_1_label || '产品', desc: map.home_sidebar_item_1_desc || '从构想到上线，记录每个产品的完整生命周期。包括产品定位、技术选型、发布策略和用户反馈。' },
          { label: map.home_sidebar_item_2_label || '工具', desc: map.home_sidebar_item_2_desc || '分享自用工具和开发效率方案。从命令行工具到 Web 应用，聚焦实用性和可复用性。' },
          { label: map.home_sidebar_item_3_label || '创作', desc: map.home_sidebar_item_3_desc || '一人公司模式下的工作流、设计思路和商业思考。不只是代码，更是产品思维的全程记录。' },
        ],
      },
    };
  } catch {
    return {
      hero: {
        kicker: '产品 ｜ 工具 ｜ 创作',
        ctaLabel: '浏览全部文章',
        ctaSecondaryLabel: '关于作者',
        statPostsLabel: '累计文章',
        statTagsLabel: '关注主题',
        statLatestLabel: '最近更新',
        leadCardKicker: '站点介绍',
        leadCardDesc: '这里记录了我从 0 到 1 构建产品的过程——从想法到落地，从发布到迭代。不只是技术分享，更是产品思维的完整记录。',
        nowWritingKicker: '当前关注的方向',
        nowWritingTopics: ['产品发布与迭代记录', '独立开发工作流', '工具设计与前端实现', 'SaaS 构建实战'],
        readerExpKicker: '关于这个博客',
        readerExpDesc: '这是一个独立开发者的产品博客。每一篇文章都围绕我实际构建的产品和工具展开，记录从想法到上线的完整旅程。',
      },
      featured: {
        kicker: '推荐阅读',
        title: '值得一读的产品笔记',
        cta: '查看全部',
      },
      latest: {
        kicker: '最新作品',
        title: '产品与创作的最新动态',
      },
      sidebar: {
        kicker: '关于这个站',
        title: '独立开发者的产品记录',
        desc: '这个博客是我作为独立开发者，记录产品构建过程的场所。你可以在这里找到产品发布公告、技术实现细节、工具设计思路，以及独立开发的一手经验。',
        items: [
          { label: '产品', desc: '从构想到上线，记录每个产品的完整生命周期。包括产品定位、技术选型、发布策略和用户反馈。' },
          { label: '工具', desc: '分享自用工具和开发效率方案。从命令行工具到 Web 应用，聚焦实用性和可复用性。' },
          { label: '创作', desc: '一人公司模式下的工作流、设计思路和商业思考。不只是代码，更是产品思维的全程记录。' },
        ],
      },
    };
  }
}
