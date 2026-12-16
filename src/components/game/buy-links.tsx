import type { Dictionary } from "@/i18n/dictionaries";
import { publicConfig } from "@/lib/public-config";

/** "Onde comprar": links de afiliado (só aparecem se configurados). */
export function BuyLinks({ name, dict }: { name: string; dict: Dictionary }) {
  const stores = publicConfig.affiliates;
  if (stores.length === 0) return null;
  return (
    <aside className="mt-6 rounded-lg border p-4 text-sm">
      <p className="font-medium">{dict.buy.title}</p>
      <ul className="mt-2 flex flex-wrap gap-3">
        {stores.map((s) => (
          <li key={s.store}>
            <a
              href={s.url.replaceAll("{q}", encodeURIComponent(name))}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="underline"
            >
              {s.store}
            </a>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-2 text-xs">{dict.buy.note}</p>
    </aside>
  );
}
