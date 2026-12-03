import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/App";
import { getCatalogSection } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const section = await getCatalogSection(locale, slug);
  return section ? { title: translate(locale, section.title) } : {};
}

export default async function CatalogSectionPage({ params }) {
  const { locale, slug } = await params;
  const section = await getCatalogSection(locale, slug);
  if (!section) notFound();

  return <StorefrontView view="catalog" {...section} />;
}
