import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogNumberForm } from "@/components/CatalogNumberForm";
import { CatalogForm } from "@/components/CatalogForm";
import { CatalogProductFields } from "@/components/CatalogProductFields";
import { requireCatalogAccess, catalogProductName, catalogStatusLabel, listCatalogGroupings, readCatalogTags } from "@/lib/catalog-editor.server";
import { localizedName } from "@/lib/catalog.server";
import { translate } from "@/lib/dictionaries";
import { localePath, locales } from "@/lib/locales.mjs";
import { measurementFields } from "@/lib/size-measurements.mjs";
import { savePrice, saveStock } from "../actions";
import { addVariant, saveImage, saveProduct, savePublication, saveSizeMeasurements, setVariantActive } from "../details-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Edit product"), robots: { index: false, follow: false } };
}

function ImageFields({ locale, image }) {
  const t = (message) => translate(locale, message);
  return (
    <>
      <label>{t("Image URL")}<input name="url" required maxLength={2048} defaultValue={image?.url} /></label>
      <label>{t("Position")}<input name="position" type="number" min={0} max={999999} required defaultValue={image?.position ?? 0} /></label>
      {locales.map(({ code, label }) => (
        <label key={code}>{t("Alternative text")} · {label}<input required maxLength={240} name={"alt-" + code} defaultValue={image?.alt?.[code]} /></label>
      ))}
    </>
  );
}

export default async function EditProductPage({ params }) {
  const { locale, id } = await params;
  const database = await requireCatalogAccess(locale);
  const t = (message) => translate(locale, message);
  if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) notFound();
  const tagsEnabled = database && (await readCatalogTags(database)) !== null;

  const [product, groupings, colors] = database ? await Promise.all([database.product.findUnique({
    where: { id: Number(id) },
    select: {
      id: true, slug: true, priceCents: true, status: true, categoryId: true, featured: true,
      translations: true, collections: { select: { id: true } },
      ...(tagsEnabled && { tags: { orderBy: { label: "asc" }, select: { label: true } } }),
      sizeMeasurements: { select: { size: true, values: true, isDemo: true } },
      images: { orderBy: [{ position: "asc" }, { id: "asc" }] },
      variants: {
        orderBy: [{ position: "asc" }, { id: "asc" }],
        select: { id: true, sku: true, size: true, stock: true, active: true, color: { select: { code: true, names: true } } },
      },
    },
  }), listCatalogGroupings(database), database.color.findMany({ orderBy: { code: "asc" } })]) : [null, null, []];
  if (database && !product) notFound();

  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="admin-row-link" href={localePath(locale, "/admin/catalog")}>{t("Products")}</Link>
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
            <details className="catalog-details-section" open>
              <summary>{t("Product information")}</summary>
              <CatalogForm action={saveProduct.bind(null, locale, product.id)}>
                <CatalogProductFields locale={locale} product={product} tagsEnabled={tagsEnabled} {...groupings} />
              </CatalogForm>
            </details>
            <details className="catalog-details-section">
              <summary>{t("Publication")}</summary>
              <CatalogForm action={savePublication.bind(null, product.id)}>
                <label>
                  {t("Publication status")}
                  <select name="status" aria-label={t("Publication status")} defaultValue={product.status}>
                    {["DRAFT", "PUBLISHED", "ARCHIVED"].map((item) => <option key={item} value={item}>{t(catalogStatusLabel(item))}</option>)}
                  </select>
                </label>
              </CatalogForm>
            </details>
            <details className="catalog-details-section">
              <summary>{t("Images")}</summary>
              <details><summary>{t("Add image")}</summary>
                <CatalogForm action={saveImage.bind(null, product.id, null)} submitLabel="Add image">
                  <ImageFields locale={locale} />
                </CatalogForm>
              </details>
              {product.images.map((image) => (
                <details key={image.id}><summary>{localizedName(image.alt, locale, String(image.position))}</summary>
                  <CatalogForm action={saveImage.bind(null, product.id, image.id)} removeLabel="Remove image">
                    <ImageFields locale={locale} image={image} />
                  </CatalogForm>
                </details>
              ))}
            </details>
            {product.variants.length > 0 && (
              <details className="catalog-details-section">
                <summary>{t("Size guide")}</summary>
                <p>{t("Garment measurements in centimetres.")}</p>
                {product.sizeMeasurements.some(row => row.isDemo) && <p>{t("Rows marked * use demonstration measurements.")}</p>}
                {[...new Set(product.variants.map(item => item.size))].map(size => {
                  const row = product.sizeMeasurements.find(item => item.size === size);
                  return (
                    <details key={size}>
                      <summary>{size === "ONE" ? t("One size") : size}{row?.isDemo ? " *" : ""}</summary>
                      <CatalogForm action={saveSizeMeasurements.bind(null, product.id, size)}
                        removeLabel={row ? "Remove measurements" : undefined}>
                        {Object.entries(measurementFields).map(([field, label]) => (
                          <label key={field}>{t(label)} (cm)
                            <input name={field} inputMode="decimal" maxLength={5} defaultValue={row?.values?.[field] ?? ""} />
                          </label>
                        ))}
                      </CatalogForm>
                    </details>
                  );
                })}
              </details>
            )}
            <h2>{t("Stock by variant")}</h2>
            <details className="catalog-details-section">
              <summary>{t("Add variant")}</summary>
              <CatalogForm action={addVariant.bind(null, product.id)} submitLabel="Add variant">
                <label>SKU<input required name="sku" maxLength={150} /></label>
                <label>{t("Size")}<input required name="size" maxLength={20} /></label>
                <label>{t("Colour")}
                  <select name="color" aria-label={t("Colour")} required>
                    {colors.map((color) => (
                      <option key={color.code} value={color.code}>{localizedName(color.names, locale, color.code)}</option>
                    ))}
                  </select>
                </label>
              </CatalogForm>
            </details>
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
                        <CatalogForm action={setVariantActive.bind(null, product.id, variant.id)} submitLabel={variant.active ? "Deactivate variant" : "Activate variant"}>
                          <input type="hidden" name="active" value={variant.active ? "false" : "true"} />
                        </CatalogForm>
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
