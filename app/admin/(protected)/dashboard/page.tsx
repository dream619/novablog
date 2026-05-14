'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

interface DashboardResponse {
  posts: Array<{
    published: number;
  }>;
  total: number;
  publishedCount?: number;
  draftCount?: number;
}

interface AnalyticsResponse {
  totalPageViews: number;
  uniqueVisitors: number;
  todayViews: number;
  last24HoursViews: number;
  topPosts: Array<{ slug: string; title: string; viewCount: number }>;
  topPages: Array<{ path: string; count: number }>;
  dailyViews: Array<{ date: string; count: number }>;
  hourlyViews: Array<{ hour: number; count: number }>;
}

interface DashboardStats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalPageViews: number;
  uniqueVisitors: number;
  todayViews: number;
  last24HoursViews: number;
}

const EMPTY_ANALYTICS: AnalyticsResponse = {
  totalPageViews: 0,
  uniqueVisitors: 0,
  todayViews: 0,
  last24HoursViews: 0,
  topPosts: [],
  topPages: [],
  dailyViews: [],
  hourlyViews: [],
};

function formatPath(path: string) {
  if (path === '/') {
    return '首页';
  }

  return path;
}

function getBarWidth(value: number, max: number) {
  if (max <= 0) {
    return '0%';
  }

  return `${Math.max(8, Math.round((value / max) * 100))}%`;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
    totalPageViews: 0,
    uniqueVisitors: 0,
    todayViews: 0,
    last24HoursViews: 0,
  });
  const [analytics, setAnalytics] = useState<AnalyticsResponse>(EMPTY_ANALYTICS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [postsResponse, analyticsResponse] = await Promise.all([
          fetch('/api/admin/posts'),
          fetch('/api/admin/analytics'),
        ]);

        const postsData = (await postsResponse.json()) as DashboardResponse;
        const analyticsData = analyticsResponse.ok
          ? ((await analyticsResponse.json()) as AnalyticsResponse)
          : EMPTY_ANALYTICS;
        const publishedPosts = postsData.publishedCount ?? postsData.posts.filter((post) => Boolean(post.published)).length;
        const draftPosts = postsData.draftCount ?? Math.max(postsData.total - publishedPosts, 0);

        setStats({
          totalPosts: postsData.total,
          publishedPosts,
          draftPosts,
          totalPageViews: analyticsData.totalPageViews,
          uniqueVisitors: analyticsData.uniqueVisitors,
          todayViews: analyticsData.todayViews,
          last24HoursViews: analyticsData.last24HoursViews,
        });
        setAnalytics(analyticsData);
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  const dailyMax = useMemo(
    () => analytics.dailyViews.reduce((max, item) => Math.max(max, item.count), 0),
    [analytics.dailyViews],
  );
  const hourlyMax = useMemo(
    () => analytics.hourlyViews.reduce((max, item) => Math.max(max, item.count), 0),
    [analytics.hourlyViews],
  );
  const topPageMax = useMemo(
    () => analytics.topPages.reduce((max, item) => Math.max(max, item.count), 0),
    [analytics.topPages],
  );
  const topPostMax = useMemo(
    () => analytics.topPosts.reduce((max, item) => Math.max(max, item.viewCount), 0),
    [analytics.topPosts],
  );

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-heading-2 text-text-primary">仪表盘</h1>
          <p className="mt-2 text-sm text-text-tertiary">查看文章总量、访客访问、热门内容和最近时间段流量变化。</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/posts/new"
            className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white transition hover:bg-accent-hover"
          >
            + 写新文章
          </Link>
          <Link
            href="/admin/settings"
            className="rounded-full border border-surface-border px-5 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-hover"
          >
            站点设置
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card rounded-[var(--radius-lg)] p-6">
          <p className="text-sm text-text-tertiary">文章总数</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">{stats.totalPosts}</p>
          <p className="mt-2 text-xs text-text-tertiary">已发布 {stats.publishedPosts} / 草稿 {stats.draftPosts}</p>
        </div>
        <div className="glass-card rounded-[var(--radius-lg)] p-6">
          <p className="text-sm text-text-tertiary">总浏览量</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">{stats.totalPageViews}</p>
          <p className="mt-2 text-xs text-text-tertiary">累计页面访问次数</p>
        </div>
        <div className="glass-card rounded-[var(--radius-lg)] p-6">
          <p className="text-sm text-text-tertiary">独立访客</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">{stats.uniqueVisitors}</p>
          <p className="mt-2 text-xs text-text-tertiary">按访客标识去重统计</p>
        </div>
        <div className="glass-card rounded-[var(--radius-lg)] p-6">
          <p className="text-sm text-text-tertiary">今日 / 24小时</p>
          <p className="mt-2 text-3xl font-bold text-text-primary">
            {stats.todayViews} <span className="text-lg text-text-tertiary">/ {stats.last24HoursViews}</span>
          </p>
          <p className="mt-2 text-xs text-text-tertiary">今天访问量 / 最近 24 小时访问量</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="glass-card rounded-[var(--radius-lg)] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-text-primary">最近 7 天访问趋势</h2>
            {loading ? <span className="text-xs text-text-tertiary">加载中...</span> : null}
          </div>
          {analytics.dailyViews.length === 0 ? (
            <p className="text-sm text-text-tertiary">还没有访问数据，发布后用户打开页面就会开始累计。</p>
          ) : (
            <div className="space-y-3">
              {analytics.dailyViews.map((item) => (
                <div key={item.date} className="grid grid-cols-[96px_1fr_44px] items-center gap-3 text-sm">
                  <span className="text-text-secondary">{item.date.slice(5)}</span>
                  <div className="h-3 rounded-full bg-white/40 dark:bg-white/8">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all"
                      style={{ width: getBarWidth(item.count, dailyMax) }}
                    />
                  </div>
                  <span className="text-right font-medium text-text-primary">{item.count}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-card rounded-[var(--radius-lg)] p-6">
          <h2 className="mb-5 text-lg font-semibold text-text-primary">最近 24 小时分布</h2>
          {analytics.hourlyViews.length === 0 ? (
            <p className="text-sm text-text-tertiary">最近 24 小时还没有新访问。</p>
          ) : (
            <div className="space-y-3">
              {analytics.hourlyViews.map((item) => (
                <div key={item.hour} className="grid grid-cols-[56px_1fr_40px] items-center gap-3 text-sm">
                  <span className="text-text-secondary">{item.hour.toString().padStart(2, '0')}:00</span>
                  <div className="h-2.5 rounded-full bg-white/40 dark:bg-white/8">
                    <div
                      className="h-2.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-400 transition-all"
                      style={{ width: getBarWidth(item.count, hourlyMax) }}
                    />
                  </div>
                  <span className="text-right text-text-primary">{item.count}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="glass-card rounded-[var(--radius-lg)] p-6">
          <h2 className="mb-5 text-lg font-semibold text-text-primary">热门文章</h2>
          {analytics.topPosts.length === 0 ? (
            <p className="text-sm text-text-tertiary">暂无文章浏览数据。</p>
          ) : (
            <div className="space-y-4">
              {analytics.topPosts.map((post) => (
                <div key={post.slug} className="space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <Link
                      href={`/admin/posts/${encodeURIComponent(post.slug)}`}
                      className="line-clamp-1 text-sm font-medium text-text-primary transition hover:text-accent"
                    >
                      {post.title}
                    </Link>
                    <span className="shrink-0 text-sm text-text-secondary">{post.viewCount} 次</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/40 dark:bg-white/8">
                    <div
                      className="h-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all"
                      style={{ width: getBarWidth(post.viewCount, topPostMax) }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-card rounded-[var(--radius-lg)] p-6">
          <h2 className="mb-5 text-lg font-semibold text-text-primary">热门页面</h2>
          {analytics.topPages.length === 0 ? (
            <p className="text-sm text-text-tertiary">暂无页面访问数据。</p>
          ) : (
            <div className="space-y-4">
              {analytics.topPages.map((page) => (
                <div key={page.path} className="space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="line-clamp-1 text-sm font-medium text-text-primary">{formatPath(page.path)}</span>
                    <span className="shrink-0 text-sm text-text-secondary">{page.count} 次</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/40 dark:bg-white/8">
                    <div
                      className="h-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all"
                      style={{ width: getBarWidth(page.count, topPageMax) }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
