import { cn } from '@/lib/utils/cn';
import { renderSafeMarkdown } from '@/lib/utils/markdown';

export function SafeMarkdown({ markdown, className }: { markdown: string; className?: string }) {
  const cleanHtml = renderSafeMarkdown(markdown);
  return (
    <div
      className={cn(
        'prose prose-neutral max-w-none prose-headings:font-editorial prose-headings:tracking-tight prose-a:text-forest prose-code:font-mono prose-pre:bg-ink prose-pre:text-paper',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
