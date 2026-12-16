import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/dal";
import { importGameAction, setFeatured } from "@/lib/editor/actions";
import { listAllGames, listOpenSuggestions } from "@/lib/editor/queries";
import { resolveSuggestion } from "@/lib/suggestions/actions";
import { steam } from "@/lib/steam";

export const metadata: Metadata = {
  title: "Editor",
  robots: { index: false },
};

const field =
  "border-input bg-background h-9 rounded-lg border px-3 text-sm outline-none";

export default function EditorPage({
  searchParams,
}: PageProps<"/[lang]/editor">) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Painel de editor</h1>
      <Suspense fallback={<p className="mt-6">Carregando…</p>}>
        <Editor searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Editor({
  searchParams,
}: {
  searchParams: PageProps<"/[lang]/editor">["searchParams"];
}) {
  await requireRole("editor");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const msg = typeof sp.msg === "string" ? sp.msg : null;
  const [list, open, results] = await Promise.all([
    listAllGames(),
    listOpenSuggestions(),
    q
      ? steam()
          .searchStore(q)
          .catch(() => [])
      : Promise.resolve([]),
  ]);

  return (
    <div className="mt-6 space-y-8">
      {msg && (
        <p role="status" className="bg-muted rounded-md p-3 text-sm">
          {msg}
        </p>
      )}
      <section>
        <h2 className="font-semibold">
          Sugestões da comunidade ({open.length})
        </h2>
        {open.length === 0 ? (
          <p className="text-muted-foreground mt-2 text-sm">
            Nenhuma sugestão aberta.
          </p>
        ) : (
          <ul className="mt-3 divide-y rounded-lg border">
            {open.map((s) => (
              <li key={s.id} className="space-y-2 p-3 text-sm">
                <p className="text-muted-foreground">
                  <Link
                    href={`/pt/editor/${s.appId}`}
                    className="text-foreground font-medium hover:underline"
                  >
                    {s.gameName}
                  </Link>
                  {s.achievementName && <> · {s.achievementName}</>} ·{" "}
                  {s.lang.toUpperCase()} · {s.author ?? "conta apagada"} ·{" "}
                  {s.createdAt.toLocaleDateString("pt-BR")}
                </p>
                <p className="whitespace-pre-wrap">{s.body}</p>
                <div className="flex gap-2">
                  <form action={resolveSuggestion}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="status" value="accepted" />
                    <Button type="submit" size="sm">
                      Aceitar (já corrigi)
                    </Button>
                  </form>
                  <form action={resolveSuggestion}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="status" value="rejected" />
                    <Button type="submit" size="sm" variant="outline">
                      Recusar
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <form action={importGameAction} className="rounded-lg border p-4">
          <h2 className="font-semibold">Importar por appId</h2>
          <div className="mt-3 flex gap-2">
            <input
              name="appId"
              inputMode="numeric"
              placeholder="367520"
              required
              className={`${field} flex-1`}
            />
            <Button type="submit">Importar</Button>
          </div>
        </form>
        <form className="rounded-lg border p-4">
          <h2 className="font-semibold">Buscar na Steam por nome</h2>
          <div className="mt-3 flex gap-2">
            <input
              name="q"
              defaultValue={q}
              placeholder="Hollow Knight"
              className={`${field} flex-1`}
            />
            <Button type="submit" variant="outline">
              Buscar
            </Button>
          </div>
        </form>
      </section>

      {results.length > 0 && (
        <section>
          <h2 className="font-semibold">Resultados para “{q}”</h2>
          <ul className="mt-3 divide-y rounded-lg border">
            {results.map((r) => (
              <li key={r.appId} className="flex items-center gap-3 p-2 text-sm">
                {r.image && (
                  // eslint-disable-next-line @next/next/no-img-element -- miniatura da Steam
                  <img
                    src={r.image}
                    alt=""
                    width={120}
                    height={45}
                    className="rounded"
                  />
                )}
                <span className="flex-1">
                  {r.name}{" "}
                  <span className="text-muted-foreground">({r.appId})</span>
                </span>
                <form action={importGameAction}>
                  <input type="hidden" name="appId" value={r.appId} />
                  <Button type="submit" size="sm">
                    Importar
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-semibold">Jogos ({list.length})</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="text-muted-foreground text-left">
            <tr>
              <th className="p-2">Jogo</th>
              <th className="p-2">Status</th>
              <th className="p-2">Steam</th>
              <th className="p-2">Conquistas</th>
              <th className="p-2">Home</th>
            </tr>
          </thead>
          <tbody>
            {list.map((g) => (
              <tr key={g.appId} className="border-t">
                <td className="p-2">
                  <Link
                    href={`/pt/editor/${g.appId}`}
                    className="font-medium hover:underline"
                  >
                    {g.nameEn}
                  </Link>
                  {g.needsReview && (
                    <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-xs">
                      precisa revisão
                    </span>
                  )}
                </td>
                <td className="p-2">{g.status}</td>
                <td className="p-2">{g.steamStatus}</td>
                <td className="p-2 tabular-nums">{g.achievementCount}</td>
                <td className="p-2">
                  {g.status === "published" && (
                    <form action={setFeatured}>
                      <input type="hidden" name="appId" value={g.appId} />
                      <input
                        type="hidden"
                        name="featured"
                        value={g.featuredAt ? "0" : "1"}
                      />
                      <Button
                        type="submit"
                        size="sm"
                        variant={g.featuredAt ? "default" : "outline"}
                        title={
                          g.featuredAt
                            ? "Destacado na home (clique para tirar)"
                            : "Mostrar nos destaques da home"
                        }
                      >
                        {g.featuredAt ? "★ Destacado" : "☆ Destacar"}
                      </Button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
