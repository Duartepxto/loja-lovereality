import { StorefrontView } from "@/components/App";
import { loadCatalog } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Shop") };
}

export default async function CatalogPage({ params, searchParams }) {
  const { locale } = await params;
  const { products } = await loadCatalog(locale);
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const normalize = (value) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const filtered = terms.length ? products.filter((product) => {
    const text = normalize([product.name, product.blurb, product.cat, ...product.variants.map((variant) => variant.sku)].join(" "));
    return terms.every((term) => text.includes(term));
  }) : products;

  return (
    <StorefrontView
      view="catalog"
      title="Shop"
      products={filtered}
      emptyMessage={query ? "No products found." : undefined}
      search={{ action: localePath(locale, "/catalog"), query }}
    />
  );
}
