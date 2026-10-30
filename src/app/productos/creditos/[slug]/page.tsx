import type { Metadata } from "next";
import { ProductPage, productMetadata, productStaticParams } from "@/lib/product-route";

export const generateStaticParams = () => productStaticParams("credit");

export const generateMetadata = ({
  params,
}: PageProps<"/productos/creditos/[slug]">): Promise<Metadata> => productMetadata("credit", params);

export default function CreditProductPage({ params }: PageProps<"/productos/creditos/[slug]">) {
  return <ProductPage kind="credit" params={params} />;
}
