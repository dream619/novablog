import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface PostContentProps {
  markdown: string;
}

export function PostContent({ markdown }: PostContentProps) {
  return (
    <div
      className="prose prose-neutral max-w-none dark:prose-invert
      prose-headings:text-text-primary
      prose-p:text-text-secondary
      prose-li:text-text-secondary
      prose-a:text-accent
      prose-strong:text-text-primary
      prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:bg-bg-secondary
      prose-pre:rounded-[var(--radius-md)] prose-pre:border prose-pre:border-surface-border
      prose-img:rounded-[var(--radius-md)]"
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  );
}
