import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductImage } from "@/components/ProductImage";
import { autumnCollection, autumnLookbookPath, autumnLooks } from "@/lib/autumn-campaign";
import { loadCatalog } from "@/lib/catalog.server";
import { localePath, locales } from "@/lib/locales.mjs";

const labels = {
  pt: { back: "Todos os looks", pieces: "Peças do look", empty: "As peças deste look estão indisponíveis." },
  en: { back: "All looks", pieces: "Shop the look", empty: "The pieces from this look are unavailable." },
  es: { back: "Todos los looks", pieces: "Prendas del look", empty: "Las prendas de este look no están disponibles." },
};

export async function generateMetadata({ params }) {
  const { locale, lookId } = await params;
  const look = autumnLooks.find(item => item.id === lookId);
  return look ? { title: `${look.title[locale]} · Última Volta` } : {};
}

export default async function LookPage({ params }) {
  const { locale, slug, lookId } = await params;
  const look = autumnLooks.find(item => item.id === lookId);
  const language = locales.find(item => item.code === locale)?.language;
  if (slug !== autumnCollection || !look || !language) notFound();

  const { collections, products } = await loadCatalog(locale);
  if (!collections.some(item => item.slug === slug)) notFound();

  const catalog = new Map(products.filter(item => item.collectionSlugs.includes(slug)).map(item => [item.id, item]));
  const pieces = look.products.map(id => catalog.get(id)).filter(Boolean);
  const price = new Intl.NumberFormat(language === "en" ? "en-IE" : language, { style: "currency", currency: "EUR" });
  const copy = labels[locale];

  return (
    <main className="look-page wrap">
      <Link className="look-page__back" href={localePath(locale, `${autumnLookbookPath}#${look.id}`)}>← {copy.back}</Link>

      <div className="look-page__layout">
        <figure className="look-page__photo">
          <img className="look-page__portrait" src={look.image} alt={look.alt[locale]} fetchPriority="high" />
        </figure>
        <section className="look-page__pieces" aria-labelledby="look-pieces">
          <h1 className="display">{look.title[locale]}</h1>
          <h2 id="look-pieces">{copy.pieces} <span className="look-page__count">{pieces.length}</span></h2>
          {pieces.length ? (
            <ul className="look-pieces-grid">
              {pieces.map(product => (
                <li key={product.id}>
                  <Link href={localePath(locale, "/products/" + product.id)}>
                    <ProductImage product={product} />
                    <span><strong>{product.name}</strong><span>{price.format(product.priceCents / 100)}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p>{copy.empty}</p>}
        </section>
      </div>
    </main>
  );
}
