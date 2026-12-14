import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Platinador
        </Link>
        <nav className="text-muted-foreground text-sm">
          {/* Login Steam entra na Fase 1 */}
        </nav>
      </div>
    </header>
  );
}
