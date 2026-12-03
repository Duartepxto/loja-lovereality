import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/App";
import { loadCatalog, getStoreProduct } from "@/lib/catalog.server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const product = await getStoreProduct(locale, slug);
  return product ? { title: product.name, description: product.blurb } : {};
}

export default async function ProductPage({ params }) {
  const { locale, slug } = await params;
  const product = await getStoreProduct(locale, slug);
  if (!product) notFound();
  const { products } = await loadCatalog(locale);

  return <StorefrontView view="product" product={product} products={products} />;
}
