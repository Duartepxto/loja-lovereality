import { StorefrontView } from "@/components/App";
import { loadCatalog } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Shop") };
}

export default async function CatalogPage({ params }) {
  const { locale } = await params;
  const { products } = await loadCatalog(locale);
  return <StorefrontView view="catalog" title="Shop" products={products} />;
}
