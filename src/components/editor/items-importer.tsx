"use client";

import { useMemo, useState } from "react";
import { parseItemsInput } from "@/lib/editor/items-input";

/** Cola JSON/CSV, mostra a prévia validada e só então libera o envio. */
export function ItemsImporter({
  action,
  appId,
}: {
  action: (f: FormData) => void;
  appId: number;
}) {
  const [text, setText] = useState("");
  const result = useMemo(
    () => (text.trim() ? parseItemsInput(text) : null),
    [text],
  );
  return (
    <form action={action} className="space-y-3 text-sm">
      <input type="hidden" name="appId" value={appId} />
      <textarea
        name="payload"
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='[{"namePt":"...","nameEn":"...","locationPt":"...","locationEn":"...","chapter":"1","missable":false,"achievement":"API_NAME"}]  ou CSV com o mesmo cabeçalho'
        className="border-input bg-background w-full rounded-md border p-2 font-mono text-xs"
      />
      {result && !result.ok && (
        <ul className="text-destructive list-disc pl-5 text-xs">
          {result.errors.slice(0, 10).map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {result?.ok && (
        <div className="max-h-64 overflow-auto rounded-md border">
          <table className="w-full text-xs">
            <thead className="bg-muted text-left">
              <tr>
                <th className="p-1">PT</th>
                <th className="p-1">EN</th>
                <th className="p-1">Local</th>
                <th className="p-1">Cap.</th>
                <th className="p-1">Perdível</th>
                <th className="p-1">Conquista</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((i, idx) => (
                <tr key={idx} className="border-t">
                  <td className="p-1">{i.namePt}</td>
                  <td className="p-1">{i.nameEn}</td>
                  <td className="p-1">{i.locationPt}</td>
                  <td className="p-1">{i.chapter}</td>
                  <td className="p-1">{i.missable ? "sim" : ""}</td>
                  <td className="p-1 font-mono">{i.achievement}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="replace" className="size-4" /> Substituir
          os itens atuais
        </label>
        <button
          type="submit"
          disabled={!result?.ok}
          className="bg-primary text-primary-foreground rounded-md px-3 py-1.5 disabled:opacity-50"
        >
          Salvar {result?.ok ? `${result.items.length} itens` : ""}
        </button>
      </div>
    </form>
  );
}
