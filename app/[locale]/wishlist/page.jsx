import { StorefrontView } from "@/components/App";
import { loadCatalog } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Wishlist") };
}

export default async function WishlistPage({ params }) {
  const { locale } = await params;
  const { products } = await loadCatalog(locale);
  return <StorefrontView view="wishlist" products={products} />;
}
