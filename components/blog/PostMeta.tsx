interface PostMetaProps {
  date: string;
  readingTime?: number;
  tags?: string[];
}

export function PostMeta({ date, readingTime, tags }: PostMetaProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-text-tertiary">
      <time dateTime={date}>{new Date(date).toLocaleDateString('zh-CN')}</time>
      {readingTime && <span>· {readingTime} 分钟阅读</span>}
      {tags?.map((tag) => (
        <span key={tag} className="px-2 py-0.5 rounded-full bg-bg-secondary text-xs">
          {tag}
        </span>
      ))}
    </div>
  );
}
