"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

/** Textarea Markdown com pré-visualização (HTML cru ignorado). */
export function MarkdownField({
  name,
  label,
  defaultValue,
  rows = 4,
}: {
  name: string;
  label: string;
  defaultValue: string;
  rows?: number;
}) {
  const [value, setValue] = useState(defaultValue);
  const [preview, setPreview] = useState(false);
  return (
    <div className="text-sm">
      <div className="flex items-center justify-between">
        <label htmlFor={name} className="font-medium">
          {label}
        </label>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="text-muted-foreground text-xs underline-offset-4 hover:underline"
        >
          {preview ? "Editar" : "Pré-visualizar"}
        </button>
      </div>
      <textarea
        id={name}
        name={name}
        rows={rows}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        hidden={preview}
        className="border-input bg-background mt-1 w-full rounded-md border p-2 font-mono text-xs"
      />
      {preview && (
        <div className="bg-muted/40 mt-1 min-h-16 space-y-2 rounded-md border p-2 [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc">
          <ReactMarkdown skipHtml>{value || "_(vazio)_"}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
