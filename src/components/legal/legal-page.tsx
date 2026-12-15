import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { getLegalDoc, type LegalDoc } from "@/content/legal";
import { hasLocale } from "@/i18n/config";
import { supportText } from "@/i18n/support";
import { alternates } from "@/i18n/urls";
import { publicConfig } from "@/lib/public-config";

export function legalMetadata(doc: LegalDoc) {
  return async ({
    params,
  }: {
    params: Promise<{ lang: string }>;
  }): Promise<Metadata> => {
    const { lang } = await params;
    if (!hasLocale(lang)) return {};
    const d = getLegalDoc(lang, doc, publicConfig.contactEmail);
    return {
      title: d.title,
      description: d.description,
      alternates: alternates(lang, `/${doc}`),
    };
  };
}

/** Página estática de texto (privacidade, termos, sobre, contato). */
export async function LegalPage({
  params,
  doc,
}: {
  params: Promise<{ lang: string }>;
  doc: LegalDoc;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getLegalDoc(lang, doc, publicConfig.contactEmail);
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{d.title}</h1>
      <Markdown className="mt-6 leading-relaxed [&_h3]:mt-8 [&_h3]:text-lg [&_h3]:font-semibold">
        {d.body}
      </Markdown>
      {doc === "sobre" && publicConfig.supportUrl ? (
        <p className="mt-6 leading-relaxed">
          {supportText(lang).aboutBefore}
          <a
            href={publicConfig.supportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            {supportText(lang).aboutLink}
          </a>
          .
        </p>
      ) : null}
    </main>
  );
}
