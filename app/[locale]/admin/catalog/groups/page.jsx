import Link from "next/link";
import { CatalogForm } from "@/components/CatalogForm";
import { listCatalogGroupings, requireCatalogAccess } from "@/lib/catalog-editor.server";
import { translate } from "@/lib/dictionaries";
import { localePath, locales } from "@/lib/locales.mjs";
import { saveGrouping } from "../details-actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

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

export default async function CatalogGroupsPage({ params }) {
  const { locale } = await params;
  const database = await requireCatalogAccess(locale);
  const t = (message) => translate(locale, message);
  const groupings = database ? await listCatalogGroupings(database) : null;

  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="account-link" href={localePath(locale, "/admin/catalog")}>{t("Manage catalog")}</Link>
        <h1>{t("Categories and collections")}</h1>
        {groupings ? [
          ["category", "Category", "Add category", groupings.categories],
          ["collection", "Collections", "Add collection", groupings.collections],
        ].map(([kind, title, addLabel, items]) => (
          <section className="catalog-details-section" key={kind}>
            <h2>{t(title)}</h2>
            <details><summary>{t(addLabel)}</summary><GroupForm locale={locale} kind={kind} /></details>
            {items.map((item) => (
              <details key={item.id}>
                <summary>{item.names[locale] ?? item.names.en ?? item.slug}</summary>
                <GroupForm locale={locale} kind={kind} item={item} />
              </details>
            ))}
          </section>
        )) : <p>{t("Catalog editing is unavailable.")}</p>}
      </div>
    </main>
  );
}
