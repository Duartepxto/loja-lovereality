import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/App";
import { AutumnCampaign } from "@/components/AutumnCampaign";
import { autumnCollection } from "@/lib/autumn-campaign";
import { loadCatalog } from "@/lib/catalog.server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const { collections } = await loadCatalog(locale);
  return { title: collections.find((item) => item.slug === slug)?.name };
}

export default async function CollectionPage({ params }) {
  const { locale, slug } = await params;
  const { products, collections } = await loadCatalog(locale);
  const collection = collections.find((item) => item.slug === slug);
  if (!collection) notFound();

  return (
    <StorefrontView
      view="catalog"
      title={collection.name}
      intro={slug === autumnCollection ? <AutumnCampaign locale={locale} collectionName={collection.name} /> : null}
      products={products.filter((product) => product.collectionSlugs.includes(slug))}
    />
  );
}
