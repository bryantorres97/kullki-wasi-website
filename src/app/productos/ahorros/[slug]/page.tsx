import type { Metadata } from "next";
import { ProductPage, productMetadata, productStaticParams } from "@/lib/product-route";

export const generateStaticParams = () => productStaticParams("savings");

export const generateMetadata = ({
  params,
}: PageProps<"/productos/ahorros/[slug]">): Promise<Metadata> => productMetadata("savings", params);

export default function SavingsProductPage({ params }: PageProps<"/productos/ahorros/[slug]">) {
  return <ProductPage kind="savings" params={params} />;
}
