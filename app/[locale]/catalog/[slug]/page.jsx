import { notFound } from "next/navigation";
import { StorefrontView } from "@/components/App";
import { catalogSlugs, getCatalogSection } from "@/lib/catalog";
import { translate } from "@/lib/dictionaries";

export const dynamicParams = false;

export function generateStaticParams() {
  return catalogSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const section = getCatalogSection(slug);
  return section ? { title: translate(locale, section.title) } : {};
}

export default async function CatalogSectionPage({ params }) {
  const { slug } = await params;
  const section = getCatalogSection(slug);
  if (!section) notFound();

  return <StorefrontView view="catalog" {...section} />;
}
