'use client';

import { useMDXComponent } from 'next-contentlayer2/hooks';

interface PostContentProps {
  code: string;
}

export function PostContent({ code }: PostContentProps) {
  const Component = useMDXComponent(code);

  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none
      prose-headings:text-text-primary
      prose-p:text-text-secondary
      prose-a:text-accent
      prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:bg-bg-secondary
      prose-pre:rounded-[var(--radius-md)] prose-pre:border prose-pre:border-surface-border
      prose-img:rounded-[var(--radius-md)]
    ">
      <Component />
    </div>
  );
}
