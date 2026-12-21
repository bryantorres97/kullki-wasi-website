import type { Metadata } from "next";
import { LegalDocument } from "@/components/sections/legal/legal-document";
import { legalMetadata, loadLegalPage } from "@/lib/legal-pages";

const PATH = "/legal/privacidad";

export const generateMetadata = (): Promise<Metadata> => legalMetadata("privacy", PATH);

export default async function LegalPage() {
  return <LegalDocument page={await loadLegalPage("privacy")} path={PATH} />;
}
