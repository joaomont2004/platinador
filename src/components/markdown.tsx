import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

/**
 * Markdown seguro: HTML cru é ignorado (sem rehype-raw) e links
 * javascript:/data: são removidos pelo urlTransform padrão.
 */
export function Markdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-2 [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_ol]:list-decimal [&_strong]:font-semibold [&_ul]:list-disc",
        className,
      )}
    >
      <ReactMarkdown
        skipHtml
        components={{
          a: ({ href, children }) => (
            <a href={href} rel="nofollow noopener noreferrer" target="_blank">
              {children}
            </a>
          ),
          h1: "h3",
          h2: "h3",
          img: () => null,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
