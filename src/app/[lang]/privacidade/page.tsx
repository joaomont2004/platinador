import { LegalPage, legalMetadata } from "@/components/legal/legal-page";

export const generateMetadata = legalMetadata("privacidade");

export default function Page({ params }: PageProps<"/[lang]/privacidade">) {
  return <LegalPage params={params} doc="privacidade" />;
}
