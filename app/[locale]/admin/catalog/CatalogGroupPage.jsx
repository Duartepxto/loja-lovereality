import Link from "next/link";
import { CatalogForm } from "@/components/CatalogForm";
import { requireCatalogAccess } from "@/lib/catalog-editor.server";
import { localizedName } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";
import { localePath, locales } from "@/lib/locales.mjs";
import { saveGrouping } from "./details-actions";

function GroupForm({ locale, kind, item }) {
  const t = (message) => translate(locale, message);
  return (
    <CatalogForm action={saveGrouping.bind(null, kind, item?.id ?? null)}>
      {!item && <label>{t("URL identifier")}<input required name="slug" maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label>}
      {locales.map(({ code, label }) => (
        <label key={code}>{t("Name")} · {label}<input required name={"name-" + code} maxLength={160} defaultValue={item?.names?.[code]} /></label>
      ))}
    </CatalogForm>
  );
}

export async function CatalogGroupPage({ params, kind }) {
  const { locale } = await params;
  const database = await requireCatalogAccess(locale);
  const t = (message) => translate(locale, message);
  const category = kind === "category";
  const options = { orderBy: { slug: "asc" }, include: { _count: { select: { products: true } } } };
  const items = database ? await (category
    ? database.category.findMany(options)
    : database.collection.findMany(options)) : [];
  const productsPath = localePath(locale, "/admin/catalog");

  return (
    <main className="admin-page">
      <header className="admin-heading"><h1>{t(category ? "Product types" : "Collections")}</h1></header>
      {database ? (
        <div className="admin-panel admin-group-list">
          <details className="admin-group-create">
            <summary>{t(category ? "Add product type" : "Add collection")}</summary>
            <GroupForm locale={locale} kind={kind} />
          </details>
          {items.map((item) => (
            <details key={item.id}>
              <summary>{localizedName(item.names, locale, item.slug)} <small>{item._count.products} · {t("Products")}</small></summary>
              <GroupForm locale={locale} kind={kind} item={item} />
              <Link className="admin-row-link" href={productsPath + "?" + new URLSearchParams({ [kind]: item.slug })}>{t("View products")}</Link>
            </details>
          ))}
        </div>
      ) : <p>{t("Catalog editing is unavailable.")}</p>}
    </main>
  );
}
