import type { Dictionary } from "@/i18n/dictionaries";
import { summarizeLibrary } from "@/lib/profile/stats";

/** Três números no topo do perfil: platinas, em andamento e média. */
export function ProfileStats({
  library,
  dict,
}: {
  library: Parameters<typeof summarizeLibrary>[0];
  dict: Dictionary;
}) {
  const s = summarizeLibrary(library);
  const t = dict.plat.stats;
  const items = [
    { label: t.platinums, value: String(s.platinums), gold: true },
    { label: t.inProgress, value: String(s.inProgress) },
    { label: t.avg, value: s.avgPct === null ? "–" : `${s.avgPct}%` },
  ];
  return (
    <dl className="mt-6 grid grid-cols-3 gap-3">
      {items.map((i) => (
        <div key={i.label} className="bg-card rounded-lg border p-3 sm:p-4">
          <dt className="text-muted-foreground text-xs sm:text-sm">
            {i.label}
          </dt>
          <dd
            className={
              "mt-1 text-2xl font-bold tabular-nums sm:text-3xl" +
              (i.gold ? " text-primary" : "")
            }
          >
            {i.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
