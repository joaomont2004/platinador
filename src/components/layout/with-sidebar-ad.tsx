import type { ReactNode } from "react";
import { AdSlot } from "@/components/ad-slot";
import { publicConfig } from "@/lib/public-config";

/** Layout de conteúdo com anúncio lateral fixo (sticky) no desktop. */
export function WithSidebarAd({
  children,
  adLabel,
}: {
  children: ReactNode;
  adLabel: string;
}) {
  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8">
      <main className="min-w-0 flex-1">{children}</main>
      <div className="hidden w-[300px] shrink-0 lg:block">
        <div className="sticky top-4">
          <AdSlot
            slot={publicConfig.adSlots.sidebar}
            width={300}
            height={600}
            label={adLabel}
          />
        </div>
      </div>
    </div>
  );
}
