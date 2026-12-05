"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";
import { LookRail, useRailDrag } from "./LookRail";
import { useLanguage } from "@/components/LanguageProvider";
import { Placeholder } from "@/components/Placeholder";
import { ProductImage } from "@/components/ProductImage";
import { ProductCard } from "@/components/ProductCard";
import { mainlandFreeShippingCents } from "@/lib/delivery";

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

const categoryLooks = [
  ["bruma-puffer", "miradouro", { pt: "Acolchoados", en: "Puffers", es: "Acolchados" }],
  ["abrigo-hoodie", "noite", { pt: "Hoodies", en: "Hoodies", es: "Sudaderas" }],
  ["serra-knit", "lince", { pt: "Malhas", en: "Knitwear", es: "Punto" }],
  ["risco-trousers", "galeria", { pt: "Alfaiataria", en: "Tailoring", es: "Sastrería" }],
  ["lastro-jeans", "oficina", { pt: "Ganga", en: "Denim", es: "Vaqueros" }],
  ["arco-bag", "passagem", { pt: "Malas", en: "Bags", es: "Bolsos" }],
];

function ShopCategories({ products }) {
  const { href, locale } = useLanguage();
  const rail = useRef(null);
  const { handlers, preventDragClick, stopMomentum } = useRailDrag(rail);
  const entries = categoryLooks.flatMap(([productId, lookId, name]) => {
    const product = products.find(item => item.id === productId);
    const look = autumnLooks.find(item => item.id === lookId);
    return product && look ? [{ product, look, name }] : [];
  });
  const [label, previous, next] = {
    pt: ["Comprar por categoria", "Categorias anteriores", "Mais categorias"],
    en: ["Shop by category", "Previous categories", "More categories"],
    es: ["Comprar por categoría", "Categorías anteriores", "Más categorías"],
  }[locale];
  function step(direction) {
    stopMomentum();
    const viewport = rail.current;
    const distance = (viewport.firstElementChild?.offsetWidth ?? 0) + 1;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    viewport.scrollBy({ left: direction * distance, behavior });
  }
  if (!entries.length) return null;
  return (
    <nav className="shop-category-section" aria-label={label}>
      <div className="shop-categories" ref={rail} {...handlers}>
        {entries.map(({ product, look, name }) => (
          <Link key={product.id} href={href("/catalog/" + product.categorySlug)} draggable={false} onClick={preventDragClick}>
            <img src={look.image} alt="" loading="lazy" draggable={false} />
            <span>{name[locale]}</span>
          </Link>
        ))}
      </div>
      <button className="shop-category-section__prev" type="button" aria-label={previous} onClick={() => step(-1)}>←</button>
      <button className="shop-category-section__next" type="button" aria-label={next} onClick={() => step(1)}>→</button>
    </nav>
  );
}

const campaignFeatures = {
  lince: { pt: "Malhas", en: "Knitwear", es: "Punto" },
  noite: { pt: "Casacos", en: "Jackets", es: "Chaquetas" },
};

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
            {autumnLooks.filter(look => Object.hasOwn(campaignFeatures, look.id)).map(look => (
              <Link key={look.id} href={href(`${autumnLookbookPath}/${look.id}`)} aria-label={`${campaignFeatures[look.id][locale]} · ${look.title[locale]}`}>
                <img src={look.image} alt="" loading="lazy" />
                <span>{campaignFeatures[look.id][locale]}</span>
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
  ["Trousers", ["jeans", "sweatpants", "tailored-trousers", "track-pants"]],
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
  const [filtersOpen, setFiltersOpen] = useState(false);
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
            <button type="button" className="filter-toggle" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen(!filtersOpen)}>{labels.filters} {activeFilters > 0 && ("(" + activeFilters + ")")} <span aria-hidden="true">{filtersOpen ? "−" : "+"}</span></button>
            <span className="result-count" aria-live="polite">{labels.pieces} ({list.length})</span>
            <div className="filter-options" id="catalog-filters" hidden={!filtersOpen}>
              {filterable && groups.length > 1 && <FilterOptions label={t("Category")} value={category} onChange={setCategory}
                options={[["", t("All categories")], ...groups.map(label => [label, t(label)])]} />}
              {sizes.length > 0 && <FilterOptions label={t("Size")} value={size} onChange={setSize}
                options={[["", t("All sizes")], ...sizes.map(value => [value, value])]} />}
              <FilterOptions label={t("Sort")} value={sort} onChange={setSort}
                options={catalogSorts.map(value => [value, t(value)])} />
              <button type="button" className="filter-reset" disabled={!activeFilters}
                onClick={() => { setCategory(""); setSize(""); setSort("Featured"); }}>{labels.clear}</button>
            </div>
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

export function Product({ p, categoryProducts, favs, onFav, onAdd }) {
  const { href, locale, price, t } = useLanguage();
  const [color, setColor] = useState(p.colors[0]?.code);
  const [size, setSize] = useState(null);
  const [activePhoto, setActivePhoto] = useState(0);
  const [activeDetail, setActiveDetail] = useState("");
  const detailPanel = useRef(null);
  useEffect(() => {
    if (activeDetail && !detailPanel.current.open) detailPanel.current.showModal();
  }, [activeDetail]);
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
  const galleryLabel = { pt: "Fotografias do produto", en: "Product photos", es: "Fotos del producto" };

  const gallery = [...p.images];
  if (look && !gallery.some(image => image.url === look.image)) gallery.push({ url: look.image, alt: look.alt[locale] });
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
                  <img className="product-photo" src={image.url} alt={image.alt} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : undefined} />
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
              {[
                p.blurb && ["details", productCopy.details],
                sizes.length > 0 && ["sizes", t("Size guide")],
                ["shipping", t("Shipping and returns")],
              ].filter(Boolean).map(([id, label]) => (
                <button key={id} type="button" aria-haspopup="dialog" onClick={() => setActiveDetail(id)}>
                  {label}<span aria-hidden="true">+</span>
                </button>
              ))}
              {look && <Link className="pdp__lookbook" href={href(`${autumnLookbookPath}/${look.id}`)}>{{pt: "Comprar o look", en: "Shop the look", es: "Compra el look"}[locale]}</Link>}
            </div>
            <dialog ref={detailPanel} className="product-detail-panel" aria-labelledby="product-detail-title"
              onClose={() => setActiveDetail("")} onClick={(event) => {
                if (event.target !== event.currentTarget) return;
                const bounds = event.currentTarget.getBoundingClientRect();
                if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) detailPanel.current.close();
              }}>
              <header>
                <h2 id="product-detail-title">{({ details: productCopy.details, sizes: t("Size guide"), shipping: t("Shipping and returns") })[activeDetail]}</h2>
                <button type="button" className="icon-btn" onClick={() => detailPanel.current.close()} aria-label={t("Close")}><Icon.close /></button>
              </header>
              <div className="product-detail-panel__body">
                {activeDetail === "details" && <p>{p.blurb}</p>}
                {activeDetail === "sizes" && <>
                  <p>{productCopy.color} · {p.colors.find(item => item.code === color)?.label}</p>
                  <p>{t("Measurements are unavailable for this piece.")}</p>
                  <ul>{sizes.map(variant => (
                    <li key={variant.sku}><strong>{variant.size === "ONE" ? t("One size") : variant.size}</strong>
                      <span>{t(variant.stock > 0 ? "In stock" : "Out of stock")}</span></li>
                  ))}</ul>
                </>}
                {activeDetail === "shipping" && <>
                  <p>{t("Free shipping from {amount} in mainland Portugal").replace("{amount}", price(mainlandFreeShippingCents / 100))}.</p>
                  <p>{t("Shipping and returns are simulated in this demo.")}</p>
                  <Link href={href("/policies/delivery")} onClick={() => detailPanel.current.close()}>{t("Shipping and tracking")}</Link>
                  <Link href={href("/policies/returns")} onClick={() => detailPanel.current.close()}>{t("Returns and refunds")}</Link>
                </>}
              </div>
            </dialog>
          </div>
        </div>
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
      {categoryProducts.length > 0 && <ShopCategories products={categoryProducts} />}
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
