import type { Metadata } from "next";
import { ProductPage, productMetadata, productStaticParams } from "@/lib/product-route";

export const generateStaticParams = () => productStaticParams("investment");

export const generateMetadata = ({
  params,
}: PageProps<"/productos/inversiones/[slug]">): Promise<Metadata> =>
  productMetadata("investment", params);

export default function InvestmentProductPage({
  params,
}: PageProps<"/productos/inversiones/[slug]">) {
  return <ProductPage kind="investment" params={params} />;
}
