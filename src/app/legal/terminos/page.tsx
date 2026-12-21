import type { Metadata } from "next";
import { LegalDocument } from "@/components/sections/legal/legal-document";
import { legalMetadata, loadLegalPage } from "@/lib/legal-pages";

const PATH = "/legal/terminos";

export const generateMetadata = (): Promise<Metadata> => legalMetadata("terms", PATH);

export default async function LegalPage() {
  return <LegalDocument page={await loadLegalPage("terms")} path={PATH} />;
}
