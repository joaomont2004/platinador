import { LegalPage, legalMetadata } from "@/components/legal/legal-page";

export const generateMetadata = legalMetadata("contato");

export default function Page({ params }: PageProps<"/[lang]/contato">) {
  return <LegalPage params={params} doc="contato" />;
}
