import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ItemsImporter } from "@/components/editor/items-importer";
import { MarkdownField } from "@/components/editor/markdown-field";
import { Button } from "@/components/ui/button";
import { achievementTag } from "@/db/schema";
import { getDictionary } from "@/i18n/dictionaries";
import { requireRole } from "@/lib/auth/dal";
import {
  deleteItem,
  importGameAction,
  addSource,
  deleteSource,
  importItems,
  refreshGuidesAction,
  saveAchievements,
  saveSteps,
  saveSummary,
  setStatus,
} from "@/lib/editor/actions";
import { itemsPrompt } from "@/lib/editor/prompt";
import {
  canPublish,
  qualityChecks,
  suggestDifficulty,
} from "@/lib/editor/quality";
import { getEditorGame } from "@/lib/editor/queries";

export const metadata: Metadata = { title: "Editor", robots: { index: false } };

export function generateStaticParams() {
  return [{ lang: "pt", appId: "0" }];
}

const input = "border-input bg-background h-9 rounded-md border px-2 text-sm";
const tagLabels = getDictionary("pt").game.tags;

export default function EditorGamePage({
  params,
  searchParams,
}: PageProps<"/[lang]/editor/[appId]">) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link
        href="/pt/editor"
        className="text-muted-foreground text-sm hover:underline"
      >
        ← Painel de editor
      </Link>
      <Suspense fallback={<p className="mt-6">Carregando…</p>}>
        <GameEditor params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function GameEditor({
  params,
  searchParams,
}: PageProps<"/[lang]/editor/[appId]">) {
  await requireRole("editor");
  const [{ appId: raw }, sp] = await Promise.all([params, searchParams]);
  const appId = Number(raw);
  if (!Number.isInteger(appId) || appId <= 0) notFound();
  const data = await getEditorGame(appId);
  if (!data) notFound();
  const { game, achievements, tagSet, steps, items, history, sources } = data;
  const msg = typeof sp.msg === "string" ? sp.msg : null;
  const checks = qualityChecks({
    ...game,
    steps: steps.length,
    sources: sources.length,
    achievements: achievements.filter((a) => !a.removedAt),
  });
  const active = achievements.filter((a) => !a.removedAt);
  // Uma etapa em branco no fim para adicionar.
  const stepRows = [
    ...steps,
    { id: 0, titlePt: "", titleEn: "", bodyPt: "", bodyEn: "" },
  ];

  return (
    <div className="mt-4 space-y-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{game.nameEn}</h1>
          <p className="text-muted-foreground text-sm">
            appId {game.appId} · {game.status} · Steam: {game.steamStatus} ·{" "}
            <Link href={`/pt/jogo/${game.slug}`} className="underline">
              ver página
            </Link>
          </p>
        </div>
        <form action={importGameAction}>
          <input type="hidden" name="appId" value={appId} />
          <Button type="submit" variant="outline" size="sm">
            Reimportar da Steam
          </Button>
        </form>
      </header>
      {msg && (
        <p role="status" className="bg-muted rounded-md p-3 text-sm">
          {msg}
        </p>
      )}

      {game.needsReview && (
        <p role="status" className="rounded-md bg-amber-500/15 p-3 text-sm">
          A Steam ganhou conquistas novas neste jogo. Escreva as dicas que
          faltam e clique em “Publicar” de novo para tirar o aviso de “precisa
          revisão”.
        </p>
      )}

      {/* Status e qualidade */}
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">Status e checklist de qualidade</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {checks.map((c) => (
            <li key={c.label}>
              {c.ok ? "✅" : "⬜"} {c.label}
              {c.detail && (
                <span className="text-muted-foreground"> ({c.detail})</span>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {(["draft", "review", "published"] as const).map((s) => (
            <form key={s} action={setStatus}>
              <input type="hidden" name="appId" value={appId} />
              <input type="hidden" name="status" value={s} />
              <Button
                type="submit"
                size="sm"
                variant={game.status === s ? "default" : "outline"}
                disabled={s === "published" && !canPublish(checks)}
              >
                {
                  {
                    draft: "Rascunho",
                    review: "Em revisão",
                    published: "Publicar",
                  }[s]
                }
              </Button>
            </form>
          ))}
        </div>
      </section>

      {/* Resumo */}
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">Resumo</h2>
        <form action={saveSummary} className="mt-3 space-y-3">
          <input type="hidden" name="appId" value={appId} />
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex flex-col gap-1">
              Dificuldade (1–10)
              <input
                name="difficulty"
                type="number"
                min={1}
                max={10}
                defaultValue={game.difficulty ?? ""}
                className={`${input} w-24`}
              />
            </label>
            <label className="flex flex-col gap-1">
              Horas
              <input
                name="hours"
                type="number"
                min={1}
                defaultValue={game.hours ?? ""}
                className={`${input} w-24`}
              />
            </label>
            <label className="flex flex-col gap-1">
              Zeradas
              <input
                name="playthroughs"
                type="number"
                min={1}
                defaultValue={game.playthroughs ?? ""}
                className={`${input} w-24`}
              />
            </label>
            <label className="flex items-center gap-2 self-end pb-2">
              <input
                type="checkbox"
                name="hasOnline"
                defaultChecked={game.hasOnline}
                className="size-4"
              />{" "}
              Online
            </label>
            <label className="flex items-center gap-2 self-end pb-2">
              <input
                type="checkbox"
                name="hasMissable"
                defaultChecked={game.hasMissable}
                className="size-4"
              />{" "}
              Perdíveis
            </label>
            <label className="flex flex-col gap-1">
              Dificuldade afeta conquistas?
              <select
                name="difficultyAffects"
                defaultValue={triValue(game.difficultyAffects)}
                className={`${input} w-40`}
              >
                <option value="">Não informado</option>
                <option value="yes">Sim</option>
                <option value="no">Não</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              Dá para voltar depois do final?
              <select
                name="freeRoam"
                defaultValue={triValue(game.freeRoam)}
                className={`${input} w-40`}
              >
                <option value="">Não informado</option>
                <option value="yes">Sim</option>
                <option value="no">Não</option>
              </select>
            </label>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <MarkdownField
              name="summaryPt"
              label="Resumo PT"
              defaultValue={game.summaryPt ?? ""}
            />
            <MarkdownField
              name="summaryEn"
              label="Resumo EN"
              defaultValue={game.summaryEn ?? ""}
            />
          </div>
          <Button type="submit">Salvar resumo</Button>
        </form>
      </section>

      {/* Roadmap */}
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">Roadmap ({steps.length} etapas)</h2>
        <form action={saveSteps} className="mt-3 space-y-4">
          <input type="hidden" name="appId" value={appId} />
          <input type="hidden" name="count" value={stepRows.length} />
          {stepRows.map((s, i) => (
            <fieldset
              key={s.id || `new-${i}`}
              className="space-y-2 rounded-md border p-3"
            >
              <legend className="px-1 text-xs font-medium">
                {s.id
                  ? `Etapa ${i + 1}`
                  : "Nova etapa (deixe em branco para ignorar)"}
              </legend>
              <div className="grid gap-2 md:grid-cols-2">
                <input
                  name={`titlePt-${i}`}
                  defaultValue={s.titlePt}
                  placeholder="Título PT"
                  className={input}
                />
                <input
                  name={`titleEn-${i}`}
                  defaultValue={s.titleEn}
                  placeholder="Title EN"
                  className={input}
                />
                <MarkdownField
                  name={`bodyPt-${i}`}
                  label="Texto PT"
                  defaultValue={s.bodyPt}
                />
                <MarkdownField
                  name={`bodyEn-${i}`}
                  label="Text EN"
                  defaultValue={s.bodyEn}
                />
              </div>
              {s.id > 0 && (
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    name={`delete-${i}`}
                    className="size-4"
                  />{" "}
                  Apagar esta etapa
                </label>
              )}
            </fieldset>
          ))}
          <Button type="submit">Salvar roadmap</Button>
        </form>
      </section>

      {/* Conquistas */}
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">
          Conquistas ({active.length}): tags e explicações
        </h2>
        <form action={saveAchievements} className="mt-3 space-y-3">
          <input type="hidden" name="appId" value={appId} />
          {active.map((a) => (
            <div key={a.id} className="rounded-md border p-3">
              <input type="hidden" name={`present-${a.id}`} value="1" />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">
                  {a.namePt ?? a.nameEn}{" "}
                  <span className="text-muted-foreground font-mono text-xs">
                    {a.apiName}
                  </span>
                  {a.hidden && <span className="ml-1 text-xs">(secreta)</span>}
                </p>
                <p className="text-muted-foreground text-xs">
                  {a.globalPercent?.toFixed(1) ?? "?"}% ·{" "}
                  {suggestDifficulty(a.globalPercent) ?? "sem %"}
                </p>
              </div>
              <p className="text-muted-foreground text-xs">
                {a.descriptionPt ?? a.descriptionEn}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs">
                {achievementTag.enumValues.map((t) => (
                  <label key={t} className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      name={`tag-${a.id}-${t}`}
                      defaultChecked={tagSet.has(`${a.id}:${t}`)}
                      className="size-3.5"
                    />
                    {tagLabels[t]}
                  </label>
                ))}
              </div>
              <div className="mt-2 grid gap-2 md:grid-cols-2">
                <MarkdownField
                  name={`tipPt-${a.id}`}
                  label="Explicação PT"
                  defaultValue={a.tipPt ?? ""}
                  rows={2}
                />
                <MarkdownField
                  name={`tipEn-${a.id}`}
                  label="Explanation EN"
                  defaultValue={a.tipEn ?? ""}
                  rows={2}
                />
              </div>
            </div>
          ))}
          <Button type="submit">Salvar conquistas</Button>
        </form>
      </section>

      {/* Itens */}
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">Itens do checklist ({items.length})</h2>
        {items.length > 0 && (
          <ul className="mt-3 max-h-72 divide-y overflow-auto rounded-md border text-sm">
            {items.map((it) => (
              <li key={it.id} className="flex items-center gap-2 p-2">
                <span className="flex-1">
                  {it.namePt} / {it.nameEn}
                  {it.missable && (
                    <span className="ml-1 text-xs text-amber-700">
                      (perdível)
                    </span>
                  )}
                </span>
                <form action={deleteItem}>
                  <input type="hidden" name="appId" value={appId} />
                  <input type="hidden" name="itemId" value={it.id} />
                  <Button type="submit" size="xs" variant="ghost">
                    Remover
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <h3 className="mt-4 text-sm font-medium">
          Importar (JSON ou CSV) — revise a prévia antes de salvar
        </h3>
        <div className="mt-2">
          <ItemsImporter action={importItems} appId={appId} />
        </div>
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium">
            Modelo de prompt para gerar o JSON a partir da wiki
          </summary>
          <textarea
            readOnly
            rows={14}
            defaultValue={itemsPrompt(
              game.nameEn,
              active.map((a) => a.apiName),
            )}
            className="border-input bg-muted/40 mt-2 w-full rounded-md border p-2 font-mono text-xs"
          />
        </details>
      </section>

      {/* Fontes */}
      <section className="rounded-lg border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Fontes ({sources.length})</h2>
          <form action={refreshGuidesAction}>
            <input type="hidden" name="appId" value={appId} />
            <Button type="submit" size="sm" variant="outline">
              Atualizar guias da comunidade
            </Button>
          </form>
        </div>
        {sources.length > 0 && (
          <ul className="mt-3 divide-y rounded-md border text-sm">
            {sources.map((s) => (
              <li key={s.id} className="flex items-center gap-2 p-2">
                <span className="flex-1 truncate">
                  [{s.kind}] {s.title ?? s.url} {s.license && `· ${s.license}`}
                  {s.adapted && " · adaptado"}
                </span>
                <form action={deleteSource}>
                  <input type="hidden" name="appId" value={appId} />
                  <input type="hidden" name="sourceId" value={s.id} />
                  <Button type="submit" size="xs" variant="ghost">
                    Remover
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <form
          action={addSource}
          className="mt-3 grid gap-2 text-sm md:grid-cols-3"
        >
          <input type="hidden" name="appId" value={appId} />
          <select name="kind" defaultValue="wiki" className={input}>
            <option value="wiki">Wiki</option>
            <option value="steam_guide">Guia da Steam</option>
            <option value="video">Vídeo</option>
            <option value="other">Outro</option>
          </select>
          <input
            name="url"
            type="url"
            required
            placeholder="https://…"
            className={`${input} md:col-span-2`}
          />
          <input name="title" placeholder="Título" className={input} />
          <input name="author" placeholder="Autor(es)" className={input} />
          <input
            name="license"
            placeholder="Licença (ex.: CC BY-SA 3.0)"
            className={input}
          />
          <label className="flex items-center gap-2">
            <input type="checkbox" name="adapted" className="size-4" /> Trechos
            adaptados desta fonte
          </label>
          <Button type="submit" className="md:col-start-3">
            Adicionar fonte
          </Button>
        </form>
      </section>

      {/* Histórico */}
      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">Histórico</h2>
        {history.length === 0 ? (
          <p className="text-muted-foreground mt-2 text-sm">
            Nenhuma alteração registrada.
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-xs">
            {history.map((h, i) => (
              <li key={i}>
                <span className="text-muted-foreground tabular-nums">
                  {h.createdAt.toLocaleString("pt-BR", {
                    timeZone: "America/Sao_Paulo",
                  })}
                </span>{" "}
                · {h.user ?? "?"} · <strong>{h.action}</strong>{" "}
                <code className="text-muted-foreground">
                  {JSON.stringify(h.details)}
                </code>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const triValue = (v: boolean | null) => (v === null ? "" : v ? "yes" : "no");
