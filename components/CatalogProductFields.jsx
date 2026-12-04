import { translate } from "@/lib/dictionaries";
import { localizedName } from "@/lib/catalog.server";
import { locales } from "@/lib/locales.mjs";

export function CatalogProductFields({ locale, product, categories, collections, tagsEnabled }) {
  const t = (message) => translate(locale, message);
  return (
    <>
      {!product && <label>{t("URL identifier")}<input name="slug" required maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" /></label>}
      <label>
        {t("Product type")}
        <select name="category" required defaultValue={product?.categoryId ?? ""}>
          <option value="" disabled>{t("Choose a category")}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{localizedName(category.names, locale, category.slug)}</option>
          ))}
        </select>
      </label>
      {tagsEnabled && <label>
        {t("Tags")}
        <input name="tags" maxLength={1000} defaultValue={product?.tags?.map(({ label }) => label).join(", ")} aria-describedby="product-tags-help" />
        <small id="product-tags-help">{t("Separate tags with commas.")}</small>
      </label>}
      {!tagsEnabled && <p className="admin-field-note">{t("Tags are unavailable in this database.")}</p>}
      {!!collections.length && (
        <fieldset>
          <legend>{t("Collections")}</legend>
          {collections.map((collection) => (
            <label className="catalog-checkbox" key={collection.id}>
              <input name="collection" type="checkbox" value={collection.id} defaultChecked={product?.collections.some(({ id }) => id === collection.id)} />
              {localizedName(collection.names, locale, collection.slug)}
            </label>
          ))}
        </fieldset>
      )}
      <label className="catalog-checkbox"><input type="checkbox" name="featured" defaultChecked={product?.featured} />{t("Featured")}</label>
      {locales.map(({ code, label }) => {
        const translation = product?.translations.find(({ locale }) => locale === code);
        return (
          <fieldset key={code}>
            <legend lang={code}>{label}</legend>
            <label>{t("Name")} · {label}<input required maxLength={160} name={"name-" + code} defaultValue={translation?.name} /></label>
            <label>{t("Description")} · {label}<textarea required maxLength={5000} name={"description-" + code} defaultValue={translation?.description} /></label>
          </fieldset>
        );
      })}
    </>
  );
}
