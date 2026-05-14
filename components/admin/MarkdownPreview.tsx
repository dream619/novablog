'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownPreviewProps {
  markdown: string;
}

export function MarkdownPreview({ markdown }: MarkdownPreviewProps) {
  return (
    <div
      className="prose prose-neutral max-w-none dark:prose-invert
      prose-headings:text-text-primary
      prose-p:text-text-secondary
      prose-li:text-text-secondary
      prose-a:text-accent
      prose-strong:text-text-primary
      prose-code:rounded prose-code:bg-bg-secondary prose-code:px-1.5 prose-code:py-0.5
      prose-pre:rounded-[var(--radius-md)] prose-pre:border prose-pre:border-surface-border
      prose-img:rounded-[var(--radius-md)]"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {markdown || '### 预览区域\n\n这里会实时显示当前 Markdown 的渲染效果。'}
      </ReactMarkdown>
    </div>
  );
}
