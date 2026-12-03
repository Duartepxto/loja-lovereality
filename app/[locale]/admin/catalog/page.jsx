import Link from "next/link";
import { requireCatalogAccess, catalogProductName, catalogStatusLabel } from "@/lib/catalog-editor.server";
import { translate } from "@/lib/dictionaries";
import { localePath, locales } from "@/lib/locales.mjs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Manage catalog"), robots: { index: false, follow: false } };
}

export default async function CatalogAdminPage({ params, searchParams }) {
  const { locale } = await params;
  const database = await requireCatalogAccess(locale);
  const t = (message) => translate(locale, message);
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const currency = new Intl.NumberFormat(locales.find((item) => item.code === locale)?.language, {
    style: "currency", currency: "EUR",
  });
  const products = database ? await database.product.findMany({
    where: query ? {
      OR: [
        { slug: { contains: query } },
        { translations: { some: { name: { contains: query } } } },
        { variants: { some: { sku: { contains: query } } } },
      ],
    } : undefined,
    orderBy: { id: "desc" },
    select: {
      id: true, slug: true, priceCents: true, status: true,
      translations: { select: { locale: true, name: true } },
    },
  }) : [];

  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="account-link" href={localePath(locale, "/admin")}>{t("Store management")}</Link>
        <h1>{t("Manage catalog")}</h1>
        {database ? (
          <>
            <div className="catalog-admin-buttons">
              <Link className="btn btn--outline" href={localePath(locale, "/admin/catalog/new")}>{t("New product")}</Link>
              <Link className="account-link" href={localePath(locale, "/admin/catalog/groups")}>{t("Categories and collections")}</Link>
            </div>
            <form className="catalog-search">
              <label>
                {t("Product name or SKU")}
                <input name="q" type="search" defaultValue={query} maxLength={100} />
              </label>
              <button className="btn btn--outline">{t("Search")}</button>
            </form>
            {products.length ? (
              <ul className="catalog-admin-list">
                {products.map((product) => (
                  <li key={product.id}>
                    <Link href={localePath(locale, "/admin/catalog/" + product.id)}>
                      <strong>{catalogProductName(product.translations, locale, product.slug)}</strong>
                      <span>{t(catalogStatusLabel(product.status))}</span>
                      <span>{currency.format(product.priceCents / 100)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p>{t("No products found.")}</p>}
          </>
        ) : <p>{t("Catalog editing is unavailable.")}</p>}
      </div>
    </main>
  );
}
