import Link from "next/link";
import { notFound } from "next/navigation";
import { Placeholder } from "@/components/Placeholder";
import { COLLECTIONS } from "@/lib/data";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";

export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTIONS.map((collection) => ({ slug: collection.id }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: COLLECTIONS.find((item) => item.id === slug)?.sub };
}

export default async function CollectionPage({ params }) {
  const { locale, slug } = await params;
  const collection = COLLECTIONS.find((item) => item.id === slug);
  if (!collection) notFound();

  return (
    <main className="section">
      <div className="wrap">
        <div className="plp__head">
          <p>{collection.name} · {translate(locale, "Sample collection")}</p>
          <h1>{collection.sub}</h1>
          <Link href={localePath(locale, "/collections")}>{translate(locale, "All collections")}</Link>
        </div>
        <figure className="collection-card">
          <Placeholder tone={collection.tone} label={collection.label} />
        </figure>
      </div>
    </main>
  );
}
