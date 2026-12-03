import Link from "next/link";
import { notFound } from "next/navigation";
import { autumnCollection, autumnLooks } from "@/lib/autumn-campaign";
import { loadCatalog } from "@/lib/catalog.server";
import { localePath } from "@/lib/locales.mjs";

export const metadata = { title: "Última Volta · Lookbook" };

export default async function LookbookPage({ params }) {
  const { locale, slug } = await params;
  if (slug !== autumnCollection) notFound();
  const { collections, products } = await loadCatalog(locale);
  const collection = collections.find(({ slug }) => slug === autumnCollection);
  if (!collection) notFound();

  const collectionProducts = new Map(
    products.filter(({ collectionSlugs }) => collectionSlugs.includes(autumnCollection))
      .map((product) => [product.id, product]),
  );
  const label = { pt: "Peças do look", en: "Shop the look", es: "Compra el look" };

  return (
    <main className="section wrap">
      <div className="plp__head">
        <Link className="eyebrow" href={localePath(locale, `/collections/${autumnCollection}`)}>{collection.name}</Link>
        <h1>Última Volta</h1>
      </div>
      <div className="autumn-lookbook">
        {autumnLooks.map((look, index) => (
          <article className="autumn-look" key={look.id} id={look.id}>
            <img src={look.image} alt={look.alt[locale]} width="980" height="1225" loading={index === 0 ? "eager" : "lazy"} />
            <div className="autumn-look__details">
              <h2 className="display">{look.title[locale]}</h2>
              <ul aria-label={label[locale]}>
                {look.products.map((slug) => {
                  const product = collectionProducts.get(slug);
                  return product && <li key={slug}><Link href={localePath(locale, `/products/${slug}`)}>{product.name}</Link></li>;
                })}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
