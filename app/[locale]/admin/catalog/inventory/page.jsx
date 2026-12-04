import Link from "next/link";
import { AdminTable } from "@/components/AdminTable";
import { CatalogNumberForm } from "@/components/CatalogNumberForm";
import { requireCatalogAccess, catalogProductName } from "@/lib/catalog-editor.server";
import { localizedName } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { saveStock } from "../actions";

export const metadata = { robots: { index: false, follow: false } };

export default async function InventoryPage({ params, searchParams }) {
  const { locale } = await params;
  const database = await requireCatalogAccess(locale);
  const t = (message) => translate(locale, message);
  const { q, availability } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const selected = availability === "empty" || availability === "available" ? availability : "";
  const path = localePath(locale, "/admin/catalog");
  const variants = database ? await database.productVariant.findMany({
    where: {
      active: true,
      product: { status: { not: "ARCHIVED" } },
      ...(selected && { stock: selected === "empty" ? 0 : { gt: 0 } }),
      ...(search && { OR: [
        { sku: { contains: search } },
        { product: { translations: { some: { name: { contains: search } } } } },
      ] }),
    },
    orderBy: [{ productId: "desc" }, { position: "asc" }, { id: "asc" }],
    select: {
      id: true, sku: true, size: true, stock: true,
      color: { select: { code: true, names: true } },
      product: { select: { id: true, slug: true, translations: { select: { name: true, locale: true } } } },
    },
  }) : [];

  return (
    <main className="admin-page">
      <header className="admin-heading"><h1>{t("Inventory")}</h1></header>
      <div className="admin-panel">
        {database && <form className="admin-filters" action={path + "/inventory"}>
          <label>{t("Search products")}<input name="q" type="search" defaultValue={search} maxLength={100} placeholder={t("Product name or SKU")} /></label>
          <label>{t("Availability")}<select name="availability" defaultValue={selected}>
            <option value="">{t("All variants")}</option>
            <option value="available">{t("In stock")}</option>
            <option value="empty">{t("Out of stock")}</option>
          </select></label>
          <button className="admin-button">{t("Filter")}</button>
        </form>}
        <AdminTable columns={["Product", "SKU", "Variant", "Inventory"].map(t)} rows={variants.map(({ id, sku, size, stock, color, product }) => {
          const description = localizedName(color.names, locale, color.code) + " · " + (size === "ONE" ? t("One size") : size);
          return {
            key: id,
            cells: [
              <Link className="admin-row-link" href={path + "/" + product.id}>{catalogProductName(product.translations, locale, product.slug)}</Link>,
              sku,
              description,
              <CatalogNumberForm action={saveStock.bind(null, product.id, id)} amount={stock} field="stock" description={sku} />,
            ],
          };
        })} empty={t(database ? "No matching variants." : "Catalog editing is unavailable.")} />
      </div>
    </main>
  );
}
