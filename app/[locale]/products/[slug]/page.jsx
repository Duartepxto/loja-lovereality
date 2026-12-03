import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/App";
import { getProduct } from "@/lib/catalog";
import { PRODUCTS } from "@/lib/data";
import { getMessages } from "@/lib/dictionaries";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.id }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: getMessages(locale).productDescriptions?.[product.id] ?? product.blurb,
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return <StorefrontView view="product" product={product} />;
}
