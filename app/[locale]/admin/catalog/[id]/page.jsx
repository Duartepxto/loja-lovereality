import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogNumberForm } from "@/components/CatalogNumberForm";
import { requireCatalogAccess, catalogProductName, catalogStatusLabel } from "@/lib/catalog-editor.server";
import { localizedName } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { savePrice, saveStock } from "../actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Edit product"), robots: { index: false, follow: false } };
}

export default async function EditProductPage({ params }) {
  const { locale, id } = await params;
  const database = await requireCatalogAccess(locale);
  const t = (message) => translate(locale, message);
  if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) notFound();

  const product = database ? await database.product.findUnique({
    where: { id: Number(id) },
    select: {
      id: true, slug: true, priceCents: true, status: true,
      translations: { select: { locale: true, name: true } },
      variants: {
        orderBy: [{ position: "asc" }, { id: "asc" }],
        select: { id: true, sku: true, size: true, stock: true, active: true, color: { select: { code: true, names: true } } },
      },
    },
  }) : null;
  if (database && !product) notFound();

  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="account-link" href={localePath(locale, "/admin/catalog")}>{t("Manage catalog")}</Link>
        {product ? (
          <>
            <div className="catalog-admin-heading">
              <h1>{catalogProductName(product.translations, locale, product.slug)}</h1>
              <p>{t(catalogStatusLabel(product.status))}</p>
            </div>
            {product.status === "PUBLISHED" && (
              <Link className="account-link" href={localePath(locale, "/products/" + product.slug)}>{t("View in store")}</Link>
            )}
            <div className="catalog-admin-price">
              <CatalogNumberForm action={savePrice.bind(null, product.id)} amount={product.priceCents} field="price" />
            </div>
            <h2>{t("Stock by variant")}</h2>
            {product.variants.length ? (
              <ul className="catalog-admin-variants">
                {product.variants.map((variant) => {
                  const color = localizedName(variant.color.names, locale, variant.color.code);
                  const size = variant.size === "ONE" ? t("One size") : variant.size;
                  return (
                    <li key={variant.id}>
                      <div>
                        <strong>{color} · {size}</strong>
                        <p>{variant.sku}{variant.active ? "" : " · " + t("Inactive")}</p>
                      </div>
                      <CatalogNumberForm
                        action={saveStock.bind(null, product.id, variant.id)}
                        amount={variant.stock}
                        field="stock"
                        description={color + " · " + size}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : <p>{t("This product has no variants.")}</p>}
          </>
        ) : <><h1>{t("Edit product")}</h1><p>{t("Catalog editing is unavailable.")}</p></>}
      </div>
    </main>
  );
}
