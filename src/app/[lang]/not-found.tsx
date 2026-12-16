import Link from "next/link";

/**
 * 404 dentro de /pt e /en. not-found.tsx não recebe params, então o texto
 * vem nos dois idiomas.
 */
export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold tracking-tight">
        Página não encontrada
      </h1>
      <p className="text-muted-foreground mt-1">Page not found</p>
      <p className="mt-6 text-sm">
        O guia que você procura não existe ou ainda não foi publicado. · This
        guide does not exist or is not published yet.
      </p>
      <div className="mt-8 flex justify-center gap-4 text-sm">
        <Link href="/pt/jogos" className="underline">
          Ver todos os guias
        </Link>
        <Link href="/en/jogos" className="underline">
          Browse all guides
        </Link>
      </div>
    </main>
  );
}
