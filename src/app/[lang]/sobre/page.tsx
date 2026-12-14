import { LegalPage, legalMetadata } from "@/components/legal/legal-page";

export const generateMetadata = legalMetadata("sobre");

export default function Page({ params }: PageProps<"/[lang]/sobre">) {
  return <LegalPage params={params} doc="sobre" />;
}
