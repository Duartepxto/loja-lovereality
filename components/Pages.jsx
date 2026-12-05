"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";
import { LookRail, RailControls, useRailDrag } from "./LookRail";
import { useLanguage } from "@/components/LanguageProvider";
import { Placeholder } from "@/components/Placeholder";
import { ProductImage } from "@/components/ProductImage";
import { ProductCard } from "@/components/ProductCard";
import { mainlandFreeShippingCents } from "@/lib/delivery";
import { trouserCategories } from "@/lib/catalog-groups";

import { autumnHero } from "@/lib/autumn-media";
import { autumnCollection, autumnLooks } from "@/lib/autumn-campaign";

function ProductGrid({ products, favs, onFav }) {
  return (
    <div className="grid-products">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} isFav={favs.has(product.id)} onFav={onFav} />
      ))}
    </div>
  );
}

function ProductRecommendations({ products, favs, onFav }) {
  const { locale } = useLanguage();
  const rail = useRef(null);
  const { handlers, preventDragClick, stopMomentum } = useRailDrag(rail);
  const title = { pt: "Produtos recomendados", en: "Recommended products", es: "Productos recomendados" }[locale];
  return (
    <section className="product-recommendations" aria-labelledby="product-recommendations-title">
      <div className="product-recommendations__heading">
        <h2 id="product-recommendations-title">{title}</h2>
        <RailControls rail={rail} stopMomentum={stopMomentum} />
      </div>
      <div className="product-recommendations__rail" ref={rail} {...handlers}
        onClickCapture={preventDragClick} onDragStart={event => event.preventDefault()}>
        {products.map(product => (
          <ProductCard key={product.id} product={product} isFav={favs.has(product.id)} onFav={onFav} />
        ))}
      </div>
    </section>
  );
}

const campaignFeatures = [
  { category: "knitwear", label: { pt: "Malhas", en: "Knitwear", es: "Punto" }, image: "/autumn/ultima-volta/campanha-look-lince-v3.webp" },
  { category: "trousers", label: { pt: "Calças", en: "Trousers", es: "Pantalones" }, image: "/autumn/ultima-volta/risco-trousers-uso.webp" },
];

const studioProductIds = ["limiar-bomber", "serra-knit", "lastro-jeans", "abrigo-hoodie"];

export function Home({ products, collections }) {
  const { href, t, locale } = useLanguage();
  const collection = collections.find(item => item.slug === autumnCollection);
  const studioProducts = studioProductIds
    .map(id => products.find(product => product.id === id))
    .filter(product => product?.images.length);
  return (
    <main className="store-home">
      <section className="hero hero--autumn">
        <div className="hero-diptych">
          <img src="/autumn/ultima-volta/abertura-look.webp" alt={{ pt: "Malha creme e ganga escura num portal de azulejos", en: "Cream knitwear and dark denim in a tiled doorway", es: "Punto crema y vaqueros oscuros en un portal de azulejos" }[locale]} fetchPriority="high" />
          <img src="/autumn/ultima-volta/abertura-detalhe.webp" alt={{ pt: "Pormenor de malha e casaco verde", en: "Close-up of knitwear and a green jacket", es: "Detalle de punto y chaqueta verde" }[locale]} loading="lazy" />
        </div>
        <div className="hero__overlay">
          <h1 className="hero__title">Última Volta</h1>
          <Link className="btn btn--lg btn--outline-cream" href={href(collection?.slug === autumnCollection ? `/collections/${autumnCollection}` : "/catalog")}>{t("Shop Now")}</Link>
        </div>
      </section>
      {studioProducts.length > 0 && (
        <section className="home-arrivals" aria-label={t("Shop")}>
          {studioProducts.map(product => (
            <Link key={product.id} href={href("/products/" + product.id)} aria-label={product.name}>
              <img src={`/autumn/ultima-volta/estudio-${product.id}.webp`} alt="" loading="lazy" />
            </Link>
          ))}
        </section>
      )}
      {collection && (
        <>
          <div className="look-pair">
            {campaignFeatures.map(({ category, label, image }) => (
              <Link key={category} href={href("/catalog/" + category)}>
                <img src={image} alt="" loading="lazy" />
                <span>{label[locale]}</span>
              </Link>
            ))}
          </div>
          <LookRail />
        </>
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
      <section className="saved-empty">
        <h2>{t("No saved favorites yet.")}</h2>
        <Link className="btn" href={href("/catalog")}>{t("Start Shopping")}</Link>
      </section>}
  </main>;
}

const categoryGroups = [
  ["Outerwear", ["bomber", "varsity", "puffer", "leather-jackets", "blazers"]],
  ["Knitwear and sweatshirts", ["knitwear", "hoodies", "zip-hoodies", "quarter-zips"]],
  ["Tops", ["t-shirts", "long-sleeves", "shirts", "rugby-polos"]],
  ["Trousers", trouserCategories],
  ["Accessories", ["bags", "caps", "earflap-caps", "socks", "charms", "boxers"]],
];
const categoryGroupBySlug = new Map(categoryGroups.flatMap(([label, slugs]) => slugs.map(slug => [slug, label])));
const letterSizes = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const catalogSorts = ["Featured", "Price: low to high", "Price: high to low"];

function FilterOptions({ label, options, value, onChange }) {
  return (
    <fieldset className="filter-group">
      <legend>{label}</legend>
      <div>
        {options.map(([key, text]) => (
          <button type="button" key={key} aria-pressed={key === value} onClick={() => onChange(key)}>{text}</button>
        ))}
      </div>
    </fieldset>
  );
}

export function Collection({ title, products, emptyMessage = "No pieces here yet — check back soon.", filterable = true, search, favs, onFav, intro }) {
  const { t, locale } = useLanguage();
  const labels = catalogLabels[locale];
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [sort, setSort] = useState("Featured");
  const activeFilters = [category, size, sort !== "Featured"].filter(Boolean).length;
  const groupOf = (product) => categoryGroupBySlug.get(product.categorySlug) ?? "Other products";
  const presentGroups = new Set(products.map(groupOf));
  const groups = [...categoryGroups.map(([label]) => label), "Other products"].filter(label => presentGroups.has(label));
  const sizes = letterSizes.filter(size => products.some(product =>
    product.variants.some(variant => variant.size === size && variant.stock > 0),
  ));
  const list = products.filter(product =>
    (!category || groupOf(product) === category) &&
    (!size || product.variants.some(variant => variant.size === "ONE" || (variant.size === size && variant.stock > 0))),
  );
  if (sort === "Price: low to high") list.sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "Price: high to low") list.sort((a, b) => b.priceCents - a.priceCents);

  return (
    <main className="plp">
      <div className="wrap">
        {intro ?? <div className="plp__head"><h1>{t(title)}</h1></div>}
        {search?.query && <p className="catalog-query">{t("Search")}: <strong>{search.query}</strong></p>}
        {products.length > 0 && (
          <div className="plp__filters">
            <span className="result-count" aria-live="polite">{labels.pieces} ({list.length})</span>
            <details>
              <summary className="filter-toggle">{labels.filters}{activeFilters > 0 && (" (" + activeFilters + ")")}<span className="disclosure-mark" aria-hidden="true" /></summary>
              <div className="filter-options">
                {filterable && groups.length > 1 && <FilterOptions label={t("Category")} value={category} onChange={setCategory}
                  options={[["", t("All categories")], ...groups.map(label => [label, t(label)])]} />}
                {sizes.length > 0 && <FilterOptions label={t("Size")} value={size} onChange={setSize}
                  options={[["", t("All sizes")], ...sizes.map(value => [value, value])]} />}
                <FilterOptions label={t("Sort")} value={sort} onChange={setSort}
                  options={catalogSorts.map(value => [value, t(value)])} />
                <button type="button" className="filter-reset" disabled={!activeFilters}
                  onClick={() => { setCategory(""); setSize(""); setSort("Featured"); }}>{labels.clear}</button>
              </div>
            </details>
          </div>
        )}
        <ProductGrid products={list} favs={favs} onFav={onFav} />
        {list.length === 0 && <p className="plp__empty">{t(emptyMessage)}</p>}
      </div>
    </main>
  );
}

function setCartHoverOrigin(event) {
  const button = event.currentTarget;
  const { left, top, width, height } = button.getBoundingClientRect();
  const x = event.clientX - left;
  const y = event.clientY - top;
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 1;
  button.style.setProperty("--cart-hover-x", x + "px");
  button.style.setProperty("--cart-hover-y", y + "px");
  button.style.setProperty("--cart-hover-radius", radius + "px");
}

function ProductDisclosure({ label, children }) {
  return <details>
    <summary>{label}<span className="disclosure-mark" aria-hidden="true" /></summary>
    <div className="product-disclosure__content">{children}</div>
  </details>;
}

export function Product({ p, catalogProducts, favs, onFav, onAdd }) {
  const { href, locale, price, t } = useLanguage();
  const [color, setColor] = useState(p.colors[0]?.code);
  const [size, setSize] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const photoFrames = useRef([]);
  const frameList = useRef(null);
  const purchaseArea = useRef(null);
  const inlinePurchase = useRef(null);
  const sizePicker = useRef(null);
  const [dockVisible, setDockVisible] = useState(false);

  useEffect(() => {
    const mobile = matchMedia("(max-width: 860px)");
    const area = purchaseArea.current;
    const action = inlinePurchase.current;
    function updateDock() {
      if (!mobile.matches) {
        setDockVisible(false);
        return;
      }
      const viewportBottom = window.innerHeight;
      setDockVisible(area.getBoundingClientRect().top < viewportBottom
        && action.getBoundingClientRect().bottom > viewportBottom);
    }

    const observer = new ResizeObserver(updateDock);
    observer.observe(area);
    observer.observe(action);
    window.addEventListener("scroll", updateDock, { passive: true });
    window.addEventListener("resize", updateDock);
    updateDock();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateDock);
      window.removeEventListener("resize", updateDock);
    };
  }, []);

  function focusSizes() {
    const picker = sizePicker.current;
    picker?.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
    picker?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  const sizes = p.variants.filter((variant) => variant.colorCode === color);
  const selected = sizes.find((variant) => variant.size === size);
  const available = p.variants.some((variant) => variant.stock > 0);
  const look = autumnLooks.find(({ products }) => products.includes(p.id));
  const lookProducts = look?.products.flatMap(id => {
    const piece = catalogProducts.find(product => product.id === id);
    return piece ? [piece] : [];
  }) ?? [];
  const categoryGroup = categoryGroupBySlug.get(p.categorySlug);
  const relevance = product => {
    if (product.categorySlug === p.categorySlug) return 3;
    if (categoryGroup && categoryGroupBySlug.get(product.categorySlug) === categoryGroup) return 2;
    return Number(product.collectionSlugs.some(slug => p.collectionSlugs.includes(slug)));
  };
  const recommendations = catalogProducts.filter(product => product.id !== p.id)
    .map(product => ({ product, score: relevance(product) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ product }) => product);
  const galleryLabel = { pt: "Fotografias do produto", en: "Product photos", es: "Fotos del producto" };

  const gallery = p.images;
  const photoCount = gallery.length;
  useEffect(() => {
    if (photoCount < 2) return;
    const mobile = matchMedia("(max-width: 860px)");
    let observer;
    function observePhotos() {
      observer?.disconnect();
      const visible = new Map();
      observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, intersectionRatio }) => visible.set(target, intersectionRatio));
        const best = photoFrames.current.slice(0, photoCount).reduce((winner, frame, index) => {
          const ratio = visible.get(frame) ?? 0;
          return ratio > winner.ratio ? { index, ratio } : winner;
        }, { index: 0, ratio: 0 });
        if (best.ratio > 0) setActivePhoto(best.index);
      }, {
        root: mobile.matches ? frameList.current : null,
        rootMargin: mobile.matches ? "0px" : "-12% 0px -24% 0px",
        threshold: [0, .15, .3, .45, .6, .75, .9, 1],
      });
      photoFrames.current.slice(0, photoCount).forEach(frame => { if (frame) observer.observe(frame); });
    }
    observePhotos();
    mobile.addEventListener("change", observePhotos);
    return () => {
      observer.disconnect();
      mobile.removeEventListener("change", observePhotos);
    };
  }, [photoCount]);

  function showPhoto(index) {
    const frame = photoFrames.current[index];
    if (!frame) return;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    if (matchMedia("(max-width: 860px)").matches) {
      frameList.current.scrollTo({ left: frame.offsetLeft, behavior });
    } else {
      frame.scrollIntoView({ block: "start", behavior });
    }
  }
  const productCopy = {
    pt: { details: "Detalhes da peça", color: "Cor escolhida" },
    en: { details: "Product details", color: "Selected colour" },
    es: { details: "Detalles de la prenda", color: "Color seleccionado" },
  }[locale];

  return (
    <main className="product-page">
      <div className="wrap">
        <nav className="product-breadcrumb" aria-label={t("Breadcrumb")}>
          <Link href={href("/catalog")}>{t("Shop")}</Link>
          <span aria-hidden="true">/</span>
          <Link href={href("/catalog/" + p.categorySlug)}>{p.cat}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.name}</span>
        </nav>
        <div className="pdp" ref={purchaseArea}>
          <div className="product-gallery" role="region" aria-label={galleryLabel[locale]}>
            {gallery.length > 1 && <div className="product-gallery__thumbs">
              {gallery.map((image, index) => (
                <button key={image.url + index} type="button" onClick={() => showPhoto(index)}
                  aria-current={index === activePhoto ? "true" : undefined}
                  aria-label={t("Photo {current} of {total}").replace("{current}", index + 1).replace("{total}", photoCount) + (image.alt ? " · " + image.alt : "")}>
                  <img src={image.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>}
            <div className="product-gallery__frames" ref={frameList}>
              {gallery.length ? gallery.map((image, index) => (
                <figure key={image.url + index} ref={element => { photoFrames.current[index] = element; }}>
                  <img className="product-photo" src={image.url} alt={image.alt} loading={index < 2 ? "eager" : "lazy"}
                    decoding={index === 0 ? undefined : "async"} fetchPriority={index === 0 ? "high" : undefined} />
                </figure>
              )) : <ProductImage product={p} />}
            </div>
            {photoCount > 1 && <span className="product-gallery__position"
              aria-label={t("Photo {current} of {total}").replace("{current}", activePhoto + 1).replace("{total}", photoCount)}>
              {activePhoto + 1} / {photoCount}
            </span>}
          </div>
          <div className="pdp__info">
            <div className="pdp__heading">
              <h1>{p.name}</h1>
              <button type="button" className="icon-btn product-save" aria-label={t("Save")} aria-pressed={favs.has(p.id)} onClick={() => onFav(p.id)}><Icon.heart /></button>
            </div>
            <div className="pdp__price">{price(p.priceCents / 100)}</div>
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
                <div className="pdp__sizes" ref={sizePicker} role="group" aria-label={t("Size")}>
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
            <div className="pdp__cta" ref={inlinePurchase}>
              <button
                className="btn btn--block btn--lg product-add"
                onPointerEnter={setCartHoverOrigin}
                disabled={!selected || selected.stock <= 0}
                onClick={() => onAdd(selected.sku)}
              >
                {t("Add to Cart")} — {price(p.priceCents / 100)}
              </button>
            </div>
            <div className="pdp__delivery">
              <Link href={href("/policies/delivery")}>{t("Free shipping from {amount} in mainland Portugal").replace("{amount}", price(mainlandFreeShippingCents / 100))}</Link>
              <Link href={href("/policies/returns")}>{t("Returns within 30 days")}</Link>
            </div>
            <div className="product-disclosures">
              {p.blurb && <ProductDisclosure label={productCopy.details}><p>{p.blurb}</p></ProductDisclosure>}
              {sizes.length > 0 && (
                <ProductDisclosure label={t("Size guide")}>
                  <p>{productCopy.color} · {p.colors.find(item => item.code === color)?.label}</p>
                  <p>{t("Measurements are unavailable for this piece.")}</p>
                  <ul>{sizes.map(variant => (
                    <li key={variant.sku}><strong>{variant.size === "ONE" ? t("One size") : variant.size}</strong>
                      <span>{t(variant.stock > 0 ? "In stock" : "Out of stock")}</span></li>
                  ))}</ul>
                </ProductDisclosure>
              )}
              <ProductDisclosure label={t("Shipping and returns")}>
                  <p>{t("Free shipping from {amount} in mainland Portugal").replace("{amount}", price(mainlandFreeShippingCents / 100))}.</p>
                  <p>{t("Shipping and returns are simulated in this demo.")}</p>
                  <Link href={href("/policies/delivery")}>{t("Shipping and tracking")}</Link>
                  <Link href={href("/policies/returns")}>{t("Returns and refunds")}</Link>
              </ProductDisclosure>
            </div>
          </div>
        </div>
        {look && lookProducts.length > 0 && (
          <section className="product-look" aria-labelledby="product-look-title">
            <h2 id="product-look-title">{{ pt: "Comprar o look", en: "Shop the look", es: "Compra el look" }[locale]}</h2>
            <div className="product-look__layout">
              <img src={look.image} alt={look.alt[locale]} loading="lazy" decoding="async" />
              <ProductGrid products={lookProducts} favs={favs} onFav={onFav} />
            </div>
          </section>
        )}
      </div>
      {dockVisible && available && (
        <div className="mobile-purchase">
          <span>{p.name}</span>
          <button type="button" className="btn"
            disabled={!sizes.some(variant => variant.stock > 0)}
            onClick={() => selected?.stock > 0 ? onAdd(selected.sku) : focusSizes()}>
            <span>{t(selected?.stock > 0 ? "Add to Cart" : "Please select a size.")}</span>
            <strong>{price(p.priceCents / 100)}</strong>
          </button>
        </div>
      )}
      {recommendations.length > 0 && <ProductRecommendations products={recommendations} favs={favs} onFav={onFav} />}
    </main>
  );
}

export function CollectionsPage({ collections }) {
  const { href, t } = useLanguage();
  return (
    <main className="collection-index">
      <div className="wrap">
        <div className="plp__head"><h1>{t("Collections")}</h1></div>
        <div className="collections">
          {collections.map((collection) => (
            <Link className="collection-card" key={collection.slug} href={href("/collections/" + collection.slug)}>
              {collection.slug === autumnCollection
                ? <img className="collection-card__photo" src={autumnHero} alt="" loading="lazy" />
                : <Placeholder tone={collection.tone} />}
              <span className="collection-card__caption">{collection.slug === autumnCollection && <strong>Última Volta</strong>}{collection.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
