'use client';

import Link from 'next/link';
import { ArrowRight, Clock3, Layers3, NotebookPen } from 'lucide-react';
import { useMemo, useState } from 'react';

interface InteractiveHeroProps {
  title: string;
  description: string;
  totalPosts: number;
  totalTags: number;
  latestPostTitle?: string;
  latestPostDate?: string;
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
}

export function InteractiveHero({
  title,
  description,
  totalPosts,
  totalTags,
  latestPostTitle,
  latestPostDate,
  kicker,
  ctaLabel,
  ctaSecondaryLabel,
  statPostsLabel,
  statTagsLabel,
  statLatestLabel,
  leadCardKicker,
  leadCardDesc,
  nowWritingKicker,
  nowWritingTopics,
  readerExpKicker,
  readerExpDesc,
}: InteractiveHeroProps) {
  const [pointer, setPointer] = useState({ x: 0, y: 0, active: false });

  const transforms = useMemo(() => {
    if (!pointer.active) {
      return {
        shell: 'rotateX(0deg) rotateY(0deg)',
        lead: 'translate3d(0, 0, 0)',
        meta: 'translate3d(0, 0, 0)',
        note: 'translate3d(0, 0, 0)',
      };
    }

    const rotateX = ((0.5 - pointer.y) * 10).toFixed(2);
    const rotateY = ((pointer.x - 0.5) * 12).toFixed(2);
    const offsetX = ((pointer.x - 0.5) * 18).toFixed(1);
    const offsetY = ((pointer.y - 0.5) * 18).toFixed(1);

    return {
      shell: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
      lead: `translate3d(${offsetX}px, ${offsetY}px, 0)`,
      meta: `translate3d(${Number(offsetX) * -0.55}px, ${Number(offsetY) * -0.4}px, 0)`,
      note: `translate3d(${Number(offsetX) * 0.35}px, ${Number(offsetY) * -0.55}px, 0)`,
    };
  }, [pointer]);

  return (
    <section className="relative overflow-hidden rounded-[40px] border border-surface-border/80 bg-[rgba(255,255,255,0.1)] px-6 py-8 shadow-[var(--shadow-soft)] backdrop-blur-xl md:px-10 md:py-10">
      <div className="absolute inset-y-8 right-[16%] hidden w-px bg-surface-border/60 md:block" />
      <div className="absolute -right-10 top-8 h-40 w-40 rounded-full bg-[rgba(15,118,110,0.08)] blur-3xl" />
      <div className="absolute bottom-6 left-10 h-24 w-24 rounded-full bg-[rgba(188,150,95,0.12)] blur-3xl" />

      <div className="grid gap-10 md:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] md:items-end">
        <div className="space-y-8">
          <div className="space-y-5">
            <p className="editorial-kicker">{kicker}</p>
            <h1 className="max-w-3xl text-[clamp(3rem,8vw,5.9rem)] leading-[0.94] text-text-primary">
              {title}
            </h1>
            <p className="max-w-2xl text-base leading-8 text-text-secondary md:text-lg">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-all hover:translate-y-[-1px] hover:bg-accent-hover"
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-[rgba(255,255,255,0.46)] px-5 py-3 text-sm font-semibold text-text-primary transition-all hover:bg-[rgba(255,255,255,0.7)]"
            >
              {ctaSecondaryLabel}
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="glass-card rounded-[28px] px-5 py-4">
              <div className="mb-3 flex items-center gap-2 text-sm text-text-tertiary">
                <NotebookPen className="h-4 w-4" />
                {statPostsLabel}
              </div>
              <p className="text-3xl font-semibold text-text-primary">{totalPosts}</p>
            </div>
            <div className="glass-card rounded-[28px] px-5 py-4">
              <div className="mb-3 flex items-center gap-2 text-sm text-text-tertiary">
                <Layers3 className="h-4 w-4" />
                {statTagsLabel}
              </div>
              <p className="text-3xl font-semibold text-text-primary">{totalTags}</p>
            </div>
            <div className="glass-card rounded-[28px] px-5 py-4">
              <div className="mb-3 flex items-center gap-2 text-sm text-text-tertiary">
                <Clock3 className="h-4 w-4" />
                {statLatestLabel}
              </div>
              <p className="text-sm font-semibold leading-6 text-text-primary">
                {latestPostDate ? new Date(latestPostDate).toLocaleDateString('zh-CN') : '持续更新'}
              </p>
            </div>
          </div>
        </div>

        <div
          className="relative min-h-[360px] perspective-[1800px]"
          onMouseMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setPointer({
              x: (event.clientX - rect.left) / rect.width,
              y: (event.clientY - rect.top) / rect.height,
              active: true,
            });
          }}
          onMouseLeave={() => setPointer({ x: 0.5, y: 0.5, active: false })}
        >
          <div
            className="absolute inset-0 transition-transform duration-300 ease-out"
            style={{ transform: transforms.shell, transformStyle: 'preserve-3d' }}
          >
            <div
              className="glass-card absolute left-0 top-10 z-20 w-[74%] rounded-[30px] p-6"
              style={{ transform: transforms.lead }}
            >
              <p className="editorial-kicker mb-5">{leadCardKicker}</p>
              <h2 className="text-2xl leading-tight text-text-primary">
                {latestPostTitle || '最近一篇文章会在这里成为你的首页焦点。'}
              </h2>
              <p className="mt-4 text-sm leading-7 text-text-secondary">
                {leadCardDesc}
              </p>
            </div>

            <div
              className="glass-card absolute right-2 top-0 z-10 w-[48%] rounded-[26px] p-5"
              style={{ transform: transforms.meta }}
            >
              <p className="editorial-kicker mb-4">{nowWritingKicker}</p>
              <ul className="space-y-3 text-sm leading-6 text-text-secondary">
                {nowWritingTopics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>

            <div
              className="glass-card absolute bottom-2 right-8 z-10 w-[52%] rounded-[26px] p-5"
              style={{ transform: transforms.note }}
            >
              <p className="editorial-kicker mb-4">{readerExpKicker}</p>
              <p className="text-sm leading-7 text-text-secondary">
                {readerExpDesc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
