import { Clock3, Eye } from 'lucide-react';

interface PostMetaProps {
  date: string;
  readingTime?: number;
  tags?: string[];
  viewCount?: number;
}

export function PostMeta({ date, readingTime, tags, viewCount }: PostMetaProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-text-tertiary">
      <time dateTime={date}>{new Date(date).toLocaleDateString('zh-CN')}</time>
      {readingTime ? (
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="h-3.5 w-3.5" />
          {readingTime} 分钟阅读
        </span>
      ) : null}
      <span className="inline-flex items-center gap-1.5">
        <Eye className="h-3.5 w-3.5" />
        {viewCount ?? 0} 次浏览
      </span>
      {tags?.slice(0, 3).map((tag) => (
        <span
          key={tag}
          className="rounded-full border border-surface-border bg-[rgba(255,255,255,0.52)] px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-text-tertiary dark:bg-white/8 dark:text-text-secondary"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
