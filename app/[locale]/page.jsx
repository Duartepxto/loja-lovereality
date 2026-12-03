import { StorefrontView } from "@/components/App";
import { loadCatalog } from "@/lib/catalog.server";

export const dynamic = "force-dynamic";

export default async function Page({ params }) {
  const { locale } = await params;
  const { products, collections } = await loadCatalog(locale);
  return <StorefrontView view="home" products={products} collections={collections} />;
}
