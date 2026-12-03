import { StorefrontView } from "@/components/App";
import { PRODUCTS } from "@/lib/data";
import { translate } from "@/lib/dictionaries";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Wishlist") };
}

export default function WishlistPage() {
  return <StorefrontView view="wishlist" products={PRODUCTS} />;
}
