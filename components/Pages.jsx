"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { Placeholder } from "@/components/Placeholder";
import { ProductImage } from "@/components/ProductImage";
import { ProductCard } from "@/components/ProductCard";

import { autumnHero } from "@/lib/autumn-media";
import { autumnCollection, autumnLookbookPath, autumnLooks } from "@/lib/autumn-campaign";

function ProductGrid({ products, favs, onFav }) {
  return (
    <div className="grid-products">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} isFav={favs.has(product.id)} onFav={onFav} />
      ))}
    </div>
  );
}

export function Home({ products, collections, favs, onFav }) {
  const { href, t, locale } = useLanguage();
  const collection = collections[0];
  const featured = products.filter((product) => product.featured).slice(0, 4);
  return (
    <main className="store-home">
      <section className="hero hero--autumn">
        <img className="hero__campaign" src={autumnHero} alt="" width="1536" height="1024" fetchPriority="high" />
        <div className="hero__overlay">
          {collection && <span className="eyebrow">{collection.name}</span>}
          <h1 className="hero__title">
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
              {t("New Arrivals")}
            </motion.span>
          </h1>
          <Link className="btn btn--lg btn--outline-cream" href={href(collection?.slug === autumnCollection ? `/collections/${autumnCollection}` : "/catalog")}>{t("Shop Now")}</Link>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <h2>{t("New In")}</h2>
            <Link href={href("/catalog/new-arrivals")}>{t("View all")}</Link>
          </div>
          <ProductGrid products={products.slice(0, 4)} favs={favs} onFav={onFav} />
        </div>
      </section>
      {collections.some(c => c.slug === autumnCollection) && <div className="look-pair">
        {autumnLooks.map(look => <Link key={look.id} href={href(autumnLookbookPath + "#" + look.id)}>
          <img loading="lazy" src={look.image} alt={look.alt[locale]} />
          <span><small>Lookbook</small>{look.title[locale]} ↗</span>
        </Link>)}
      </div>}
      {featured.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="sec-head">
              <h2>{t("Most Wanted")}</h2>
              <Link href={href("/catalog/most-wanted")}>{t("View all")}</Link>
            </div>
            <ProductGrid products={featured} favs={favs} onFav={onFav} />
          </div>
        </section>
      )}
    </main>
  );
}

const catalogLabels = {
  pt: { filters: "Filtros", clear: "Limpar filtros", pieces: "Artigos" },
  en: { filters: "Filters", clear: "Clear filters", pieces: "Items" },
  es: { filters: "Filtros", clear: "Borrar filtros", pieces: "Artículos" },
};

export function Wishlist({ products, favs, onFav }) {
  const { href, t, locale } = useLanguage();
  return <main className="saved-page">
    <div className="saved-head"><h1>{t("Wishlist")}</h1>
      <span>{catalogLabels[locale].pieces} ({products.length})</span>
    </div>
    {products.length ? <ProductGrid products={products} favs={favs} onFav={onFav} /> :
      <section className="saved-empty"><img src={autumnLooks[0].image} alt="" />
        <div><h2>{t("No saved favorites yet.")}</h2><Link className="btn" href={href("/catalog")}>{t("Start Shopping")}</Link></div>
      </section>}
  </main>;
}

export function Collection({ title, products, emptyMessage = "No pieces here yet — check back soon.", filterable = true, search, favs, onFav, intro }) {
  const { t, locale } = useLanguage();
  const labels = catalogLabels[locale];
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const activeFilters = [category, color, size].filter(Boolean).length;
  const sizes = [...new Set(products.flatMap(product => product.variants.map(variant => variant.size)))];
  const [sort, setSort] = useState("Featured");
  const categories = new Map(products.map((product) => [product.categorySlug, product.cat]));
  const colors = new Map(products.flatMap((product) => product.colors.map((item) => [item.code, item.label])));
  const list = products.filter((product) => (
    (!category || product.categorySlug === category)
    && (!color || product.colors.some((item) => item.code === color))
    && (!size || product.variants.some(variant => variant.size === size && variant.stock > 0 && (!color || variant.colorCode === color)))
  ));
  if (sort === "Price: low to high") list.sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "Price: high to low") list.sort((a, b) => b.priceCents - a.priceCents);

  return (
    <main className="plp">
      <div className="wrap">
        {intro ?? <div className="plp__head"><h1>{t(title)}</h1></div>}
        {search && (
          <form className="catalog-search storefront-search" action={search.action}>
            <label>{t("Search products")}<input type="search" name="q" maxLength={100} defaultValue={search.query} /></label>
            <button className="btn btn--outline">{t("Search")}</button>
          </form>
        )}
        {products.length > 0 && (
          <div className="plp__filters">
            <button type="button" className="filter-toggle" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>{labels.filters} {activeFilters > 0 && ("(" + activeFilters + ")")} <span aria-hidden="true">{filtersOpen ? "−" : "+"}</span></button>
            <span className="result-count" aria-live="polite">{labels.pieces} ({list.length})</span>
            <select className="sort-btn" aria-label={t("Sort")} value={sort} onChange={(event) => setSort(event.target.value)}>
              {["Featured", "Price: low to high", "Price: high to low"].map((item) => <option key={item} value={item}>{t(item)}</option>)}
            </select>
            {filtersOpen && <div className="filter-options">
            {filterable && categories.size > 1 && (
              <select className="sort-btn" aria-label={t("Category")} value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">{t("All categories")}</option>
                {[...categories].map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
              </select>
            )}
            {colors.size > 1 && (
              <select className="sort-btn" aria-label={t("Colour")} value={color} onChange={(event) => setColor(event.target.value)}>
                <option value="">{t("All colours")}</option>
                {[...colors].map(([code, name]) => <option key={code} value={code}>{name}</option>)}
              </select>
            )}
              {sizes.length > 0 && <select className="sort-btn" aria-label={t("Size")} value={size} onChange={event => setSize(event.target.value)}>
                <option value="">{t("Size")}</option>
                {sizes.map(value => <option key={value} value={value}>{value === "ONE" ? t("One size") : value}</option>)}
              </select>}
              <button type="button" disabled={!activeFilters} onClick={() => {setColor(""); setCategory(""); setSize("");}}>{labels.clear}</button>
            </div>}
          </div>
        )}
        <ProductGrid products={list} favs={favs} onFav={onFav} />
        {list.length === 0 && <p className="plp__empty">{t(emptyMessage)}</p>}
      </div>
    </main>
  );
}

export function Product({ p, products, favs, onFav, onAdd }) {
  const { href, locale, price, t } = useLanguage();
  const [color, setColor] = useState(p.colors[0]?.code);
  const [size, setSize] = useState(null);
  const sizes = p.variants.filter((variant) => variant.colorCode === color);
  const selected = sizes.find((variant) => variant.size === size);
  const available = p.variants.some((variant) => variant.stock > 0);
  const related = products.filter((item) => item.id !== p.id).slice(0, 4);
  const look = autumnLooks.find(({ products }) => products.includes(p.id));
  const galleryLabel = { pt: "Fotografias do produto", en: "Product photos", es: "Fotos del producto" };

  return (
    <main className="section" style={{ paddingTop: 28 }}>
      <div className="wrap">
        <div className="pdp">
          <div className="pdp__gallery" role="region" aria-label={galleryLabel[locale]}>
            {p.images.length > 0
              ? p.images.map((image, index) => <ProductImage key={image.url + index} product={p} index={index} priority={index === 0} />)
              : <ProductImage product={p} />}
          </div>
          <div className="pdp__info">
            <h1>{p.name}</h1>
            <div className="pdp__price">{price(p.priceCents / 100)}</div>
            <p className="pdp__desc">{p.blurb}</p>
            {p.colors.length > 0 && (
              <>
                <div className="pdp__block-label">{t("Colour")}</div>
                <div className="pdp__swatches" role="group" aria-label={t("Colour")}>
                  {p.colors.map(({ code, hex, label }) => (
                    <button
                      key={code}
                      className={"pdp__swatch" + (color === code ? " is-active" : "")}
                      style={{ backgroundColor: hex }}
                      onClick={() => { setColor(code); setSize(null); }}
                      aria-label={label}
                      aria-pressed={color === code}
                      title={label}
                    />
                  ))}
                </div>
                <div className="pdp__block-label">{t("Size")}</div>
                <div className="pdp__sizes" role="group" aria-label={t("Size")}>
                  {sizes.map((variant) => (
                    <button
                      key={variant.sku}
                      className={"size-btn" + (variant.size === size ? " is-active" : "")}
                      onClick={() => setSize(variant.size)}
                      aria-pressed={variant.size === size}
                      disabled={variant.stock <= 0}
                      title={variant.stock <= 0 ? t("Out of stock") : undefined}
                    >
                      {variant.size === "ONE" ? t("One size") : variant.size}
                    </button>
                  ))}
                </div>
              </>
            )}
            <p className="pdp__availability" aria-live="polite">
              {selected?.stock > 0 ? t("In stock") : available && sizes.some((variant) => variant.stock > 0)
                ? t("Please select a size.") : t("Out of stock")}
            </p>
            <div className="pdp__cta">
              <button
                className="btn btn--block btn--lg"
                disabled={!selected || selected.stock <= 0}
                onClick={() => onAdd(selected.sku)}
              >
                {t("Add to Cart")} — {price(p.priceCents / 100)}
              </button>
            </div>
            <p className="pdp__availability">{t("Shipping and returns are simulated in this demo.")}</p>
            {look && <Link className="pdp__lookbook" href={href(`${autumnLookbookPath}#${look.id}`)}>Lookbook</Link>}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="sec-head"><h2>{t("You might also like")}</h2></div>
            <ProductGrid products={related} favs={favs} onFav={onFav} />
          </div>
        </section>
      )}
    </main>
  );
}

export function CollectionsPage({ collections }) {
  const { href, t } = useLanguage();
  return (
    <main className="section">
      <div className="wrap">
        <div className="plp__head"><h1>{t("Collections")}</h1></div>
        <div className="collections">
          {collections.map((collection) => (
            <Link className="collection-card" key={collection.slug} href={href("/collections/" + collection.slug)}>
              {collection.slug === autumnCollection
                ? <img className="collection-card__photo" src={autumnHero} alt="" loading="lazy" />
                : <Placeholder tone={collection.tone} />}
              <span className="collection-card__caption">{collection.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
