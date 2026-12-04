import Link from "next/link";
import { CatalogForm } from "@/components/CatalogForm";
import { CatalogProductFields } from "@/components/CatalogProductFields";
import { listCatalogGroupings, readCatalogTags, requireCatalogAccess } from "@/lib/catalog-editor.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { saveProduct } from "../details-actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function NewProductPage({ params }) {
  const { locale } = await params;
  const database = await requireCatalogAccess(locale);
  const t = (message) => translate(locale, message);
  const [groupings, tags] = database ? await Promise.all([listCatalogGroupings(database), readCatalogTags(database)]) : [null, null];

  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="admin-row-link" href={localePath(locale, "/admin/catalog")}>{t("Products")}</Link>
        <h1>{t("New product")}</h1>
        {groupings ? (
          <CatalogForm action={saveProduct.bind(null, locale, null)} submitLabel="Create draft">
            <CatalogProductFields locale={locale} tagsEnabled={tags !== null} {...groupings} />
          </CatalogForm>
        ) : <p>{t("Catalog editing is unavailable.")}</p>}
      </div>
    </main>
  );
}
