import { LegalPage, legalMetadata } from "@/components/legal/legal-page";

export const generateMetadata = legalMetadata("termos");

export default function Page({ params }: PageProps<"/[lang]/termos">) {
  return <LegalPage params={params} doc="termos" />;
}
