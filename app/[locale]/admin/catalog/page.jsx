import Link from "next/link";
import { AdminTable } from "@/components/AdminTable";
import { requireCatalogAccess, catalogProductName, catalogStatusLabel, listCatalogGroupings, readCatalogTags } from "@/lib/catalog-editor.server";
import { localizedName } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

const statuses = ["PUBLISHED", "DRAFT", "ARCHIVED"];
const clean = (value, limit = 100) => typeof value === "string" ? value.trim().slice(0, limit) : "";

export default async function CatalogAdminPage({ params, searchParams }) {
  const { locale } = await params;
  const database = await requireCatalogAccess(locale);
  const t = (message) => translate(locale, message);
  const path = localePath(locale, "/admin/catalog");
  const filters = await searchParams;
  const query = clean(filters.q);
  const category = clean(filters.category);
  const collection = clean(filters.collection);
  const status = statuses.includes(filters.status) ? filters.status : "";
  const tags = database ? await readCatalogTags(database) : null;
  const tag = tags ? clean(filters.tag, 48) : "";
  const currency = new Intl.NumberFormat(locale === "pt" ? "pt-PT" : locale, { style: "currency", currency: "EUR" });
  const [products, { categories, collections }] = database ? await Promise.all([
    database.product.findMany({
      where: {
        ...(status && { status }),
        ...(category && { category: { slug: category } }),
        ...(collection && { collections: { some: { slug: collection } } }),
        ...(tag && { tags: { some: { label: tag } } }),
        ...(query && { OR: [
          { slug: { contains: query } },
          { translations: { some: { name: { contains: query } } } },
          { variants: { some: { sku: { contains: query } } } },
          ...(tags ? [{ tags: { some: { label: { contains: query } } } }] : []),
        ] }),
      },
      orderBy: { id: "desc" },
      select: {
        id: true, slug: true, priceCents: true, status: true,
        translations: { select: { locale: true, name: true } },
        category: { select: { names: true, slug: true } },
        ...(tags && { tags: { orderBy: { label: "asc" }, select: { label: true } } }),
        images: { orderBy: [{ position: "asc" }, { id: "asc" }], take: 1, select: { url: true } },
        variants: { where: { active: true }, select: { stock: true } },
      },
    }),
    listCatalogGroupings(database),
  ]) : [[], { categories: [], collections: [] }];

  return (
    <main className="admin-page">
      <header className="admin-heading">
        <h1>{t("Products")}</h1>
        {database && <Link className="admin-button admin-button--primary" href={path + "/new"}>{t("New product")}</Link>}
      </header>
      <div className="admin-panel">
        {database && <form className="admin-filters" action={path}>
          <label>{t("Search products")}<input name="q" type="search" defaultValue={query} maxLength={100} placeholder={t("Product name or SKU")} /></label>
          <label>{t("Status")}<select name="status" defaultValue={status}>
            <option value="">{t("All statuses")}</option>
            {statuses.map((value) => <option key={value} value={value}>{t(catalogStatusLabel(value))}</option>)}
          </select></label>
          <label>{t("Product type")}<select name="category" defaultValue={category}>
            <option value="">{t("All types")}</option>
            {categories.map((item) => <option key={item.id} value={item.slug}>{localizedName(item.names, locale, item.slug)}</option>)}
          </select></label>
          <label>{t("Collections")}<select name="collection" defaultValue={collection}>
            <option value="">{t("All collections")}</option>
            {collections.map((item) => <option key={item.id} value={item.slug}>{localizedName(item.names, locale, item.slug)}</option>)}
          </select></label>
          {tags && <label>{t("Tags")}<select name="tag" defaultValue={tag}>
            <option value="">{t("All tags")}</option>
            {tags.map(({ label }) => <option key={label} value={label}>{label}</option>)}
          </select></label>}
          <button className="admin-button">{t("Filter")}</button>
        </form>}
        <AdminTable columns={["Product", "Status", "Product type", "Inventory", "Price"].map(t)} rows={products.map((product) => ({
          key: product.id,
          cells: [
            <Link className="admin-row-link admin-product-link" href={path + "/" + product.id}>
              {product.images[0] && <img src={product.images[0].url} width="42" height="48" alt="" loading="lazy" />}
              <span>{catalogProductName(product.translations, locale, product.slug)}
                {product.tags?.length > 0 && <small>{product.tags.map(({ label }) => label).join(" · ")}</small>}
              </span>
            </Link>,
            <span className="workspace-status" data-status={product.status}>{t(catalogStatusLabel(product.status))}</span>,
            localizedName(product.category.names, locale, product.category.slug),
            product.variants.reduce((total, { stock }) => total + stock, 0),
            currency.format(product.priceCents / 100),
          ],
        }))} empty={t(database ? "No products found." : "Catalog editing is unavailable.")} />
      </div>
    </main>
  );
}
