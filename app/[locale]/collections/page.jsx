import { StorefrontView } from "@/components/App";
import { loadCatalog } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Collections") };
}

export default async function CollectionsPage({ params }) {
  const { locale } = await params;
  const { collections } = await loadCatalog(locale);
  return <StorefrontView view="collections" collections={collections} />;
}
