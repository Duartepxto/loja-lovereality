import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/App";
import { getStoreProduct, getStoreSizeMeasurements } from "@/lib/catalog.server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const product = await getStoreProduct(locale, slug);
  return product ? { title: product.name, description: product.blurb } : {};
}

export default async function ProductPage({ params, searchParams }) {
  const [{ locale, slug }, { color }] = await Promise.all([params, searchParams]);
  const [product, sizeMeasurements] = await Promise.all([getStoreProduct(locale, slug), getStoreSizeMeasurements(slug)]);
  if (!product) notFound();

  const initialColor = product.colors.find(option => option.code === color)?.code;
  return <StorefrontView view="product" product={product} initialColor={initialColor} sizeMeasurements={sizeMeasurements} />;
}
