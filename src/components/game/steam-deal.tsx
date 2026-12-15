import type { Locale } from "@/i18n/config";
import { ofertasText } from "@/i18n/ofertas";
import { getSteamPrices } from "@/lib/steam/prices";

/** Selo discreto "em promoção na Steam" (nada se não houver desconto). */
export async function SteamDeal({
  appId,
  lang,
}: {
  appId: number;
  lang: Locale;
}) {
  const price = (await getSteamPrices([appId])).get(appId);
  if (!price || price.discountPercent <= 0) return null;
  const t = ofertasText(lang);
  return (
    <p className="mt-6 text-sm">
      <a
        href={`https://store.steampowered.com/app/${appId}/`}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-muted inline-block rounded-lg border px-3 py-1.5 underline"
      >
        {t.dealBadge(price.discountPercent, price.finalFormatted)}
      </a>
    </p>
  );
}
