import { cn } from "@/lib/utils";

type AdSlotProps = {
  /** Identificador do bloco de anúncio (preenchido na Fase 10). */
  slot: string;
  width: number;
  height: number;
  /** Texto do espaço reservado, no idioma da página. */
  label: string;
  className?: string;
};

/**
 * Espaço reservado para anúncio com tamanho fixo, para não causar CLS.
 * Na Fase 10 o conteúdo passa a ser o AdSense, carregado só após consentimento.
 */
export function AdSlot({ slot, width, height, label, className }: AdSlotProps) {
  return (
    <aside
      aria-label={label}
      data-ad-slot={slot}
      style={{ width, height }}
      className={cn(
        "bg-muted/40 text-muted-foreground flex shrink-0 items-center justify-center rounded-md border border-dashed text-xs",
        className,
      )}
    >
      {label}
    </aside>
  );
}
