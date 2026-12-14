import Link from "next/link";
import { Suspense } from "react";
import { UserNav } from "./user-nav";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Platinador
        </Link>
        <nav className="text-muted-foreground text-sm">
          <Suspense fallback={<span className="inline-block h-6 w-28" />}>
            <UserNav />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
