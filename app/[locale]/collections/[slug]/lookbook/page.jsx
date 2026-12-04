import Link from "next/link";
import { notFound } from "next/navigation";
import { autumnCollection, autumnLookbookPath, autumnLooks } from "@/lib/autumn-campaign";
import { loadCatalog } from "@/lib/catalog.server";
import { localePath } from "@/lib/locales.mjs";

export const metadata = { title: "Última Volta · Lookbook" };

export default async function LookbookPage({ params }) {
  const { locale, slug } = await params;
  if (slug !== autumnCollection) notFound();
  const { collections } = await loadCatalog(locale);
  const collection = collections.find(({ slug }) => slug === autumnCollection);
  if (!collection) notFound();

  return (
    <main className="section wrap">
      <div className="plp__head">
        <Link className="eyebrow" href={localePath(locale, `/collections/${autumnCollection}`)}>{collection.name}</Link>
        <h1>Última Volta</h1>
      </div>
      <div className="autumn-lookbook">
        {autumnLooks.map((look, index) => (
          <article className="autumn-look" key={look.id} id={look.id}>
            <Link href={localePath(locale, `${autumnLookbookPath}/${look.id}`)}>
              <img src={look.image} alt="" loading={index === 0 ? "eager" : "lazy"} />
              <h2>{look.title[locale]} <span aria-hidden="true">↗</span></h2>
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
