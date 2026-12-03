import { StorefrontView } from "@/components/App";
import { PRODUCTS } from "@/lib/data";
import { translate } from "@/lib/dictionaries";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Shop") };
}

export default function CatalogPage() {
  return <StorefrontView view="catalog" title="Shop" products={PRODUCTS} />;
}
