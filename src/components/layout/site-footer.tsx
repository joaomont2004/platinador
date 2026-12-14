import type { Dictionary } from "@/i18n/dictionaries";

export function SiteFooter({ dict }: { dict: Dictionary }) {
  return (
    <footer className="text-muted-foreground border-t text-xs">
      <div className="mx-auto max-w-7xl px-4 py-6">{dict.site.footer}</div>
    </footer>
  );
}
