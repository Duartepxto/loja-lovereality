"use client";
import { useLanguage } from "@/components/LanguageProvider";
/* ============================================================
   LoveReality — pages: Home, Collection (PLP), Product (PDP),
   Collections
   ============================================================ */
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PRODUCTS, COLLECTIONS, SIZES, SWATCH, FILTERS } from "@/lib/data";
import { EASE } from "@/lib/motion";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";
import { Reveal, Stagger } from "@/components/Reveal";
import { ProductCard } from "@/components/ProductCard";

/* ---- HERO ---- */
export function Hero({ onNav }) {
  const { t } = useLanguage();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(t);
  }, []);
  return (
    <section className={`hero ${ready ? "ready" : ""}`}>
      <div className="hero__panel">
        <Placeholder tone="clay" corner label="CAMPAIGN · COASTAL ALLEY" angle={120} />
      </div>
      <div className="hero__panel">
        <Placeholder tone="sea" corner label="CAMPAIGN · SEA WALL" angle={140} />
      </div>
      <div className="hero__overlay">
        <motion.span
          className="eyebrow"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
        >
          SS26 — Mansion Check-In
        </motion.span>
        <h1 className="hero__title">
          <span className="word">
            <motion.span initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.15 }}>
              {t("New Arrivals")}
            </motion.span>
          </span>
        </h1>
        <motion.button
          className="btn btn--lg btn--outline-cream"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.35 }}
          onClick={() => onNav("new-arrivals", "New Arrivals")}
        >
          {t("Shop Now")} <Icon.arrow />
        </motion.button>
      </div>
    </section>
  );
}

/* ---- Editorial banner ---- */
export function Banner({ eyebrow, title, cta, onNav, to, tones }) {
  const { t } = useLanguage();
  return (
    <Reveal as="section" clip className="banner">
      <div className="banner__panel">
        <Placeholder tone={tones[0]} corner label="EDITORIAL · LEFT" />
      </div>
      <div className="banner__panel">
        <Placeholder tone={tones[1]} corner label="EDITORIAL · RIGHT" angle={95} />
      </div>
      <div className="banner__content">
        <span className="eyebrow">{eyebrow}</span>
        <h3>{t(title)}</h3>
        <button className="btn btn--cream" onClick={() => onNav(to, title)}>
          {t(cta)} <Icon.arrow />
        </button>
      </div>
    </Reveal>
  );
}

/* ---- HOME ---- */
export function Home({ onNav, onOpenProduct, favs, onFav, onAdd }) {
  const { href, t } = useLanguage();
  const newIn = PRODUCTS.filter((product) => ["New In", "New"].includes(product.tag));
  const mostWanted = PRODUCTS.filter((product) => product.tag === "Most Wanted");
  return (
    <main>
      <Hero onNav={onNav} />

      <section className="section">
        <div className="wrap">
          <Stagger className="sec-head">
            <h2>{t("New In")}</h2>
            <a onClick={() => onNav("new-arrivals", "New In")}>{t("View all")}</a>
          </Stagger>
          <Stagger className="grid-products">
            {newIn.map((p) => (
              <ProductCard key={p.id} p={p} onOpen={onOpenProduct} isFav={favs.has(p.id)} onFav={onFav} onAdd={onAdd} />
            ))}
          </Stagger>
        </div>
      </section>

      <Banner eyebrow="SS26" title="Linen Season" cta="Shop Linen" to="pants" onNav={onNav} tones={["sand", "olive"]} />

      <section className="section">
        <div className="wrap">
          <Stagger className="sec-head">
            <h2>{t("Most Wanted")}</h2>
            <a onClick={() => onNav("most-wanted", "Most Wanted")}>{t("View all")}</a>
          </Stagger>
          <Stagger className="grid-products">
            {mostWanted.map((p) => (
              <ProductCard key={p.id} p={p} onOpen={onOpenProduct} isFav={favs.has(p.id)} onFav={onFav} onAdd={onAdd} />
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section section--tight">
        <div className="wrap">
          <Stagger className="sec-head">
            <h2>{t("Collections")}</h2>
            <a onClick={() => onNav("collections", "Collections")}>{t("View all")}</a>
          </Stagger>
          <Stagger className="collections">
            {COLLECTIONS.map((c) => (
              <Link className="collection-card" key={c.id} href={href("/collections/" + c.id)}>
                <Placeholder tone={c.tone} corner label={c.label} angle={120} />
                <span className="collection-card__caption">{c.name}</span>
              </Link>
            ))}
            <div className="collection-card collection-card--view" onClick={() => onNav("collections", "Collections")}>
              <span>
                {t("View all")}
                <br />
                {t("Collections")}
              </span>
            </div>
          </Stagger>
        </div>
      </section>

      <Banner eyebrow="SS26" title="Beachwear" cta="Dive In" to="swimwear" onNav={onNav} tones={["sea", "clay"]} />

    </main>
  );
}

/* ---- COLLECTION / PLP ---- */
export function Collection({ title, products, emptyMessage = "No pieces here yet — check back soon.", onOpenProduct, favs, onFav, onAdd }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("View all");
  const [sort, setSort] = useState("Featured");
  const [sortOpen, setSortOpen] = useState(false);

  let list = products.filter((p) => filter === "View all" || p.cat === filter);
  if (sort === "Price: low to high") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "Price: high to low") list = [...list].sort((a, b) => b.price - a.price);

  return (
    <main className="plp">
      <div className="wrap">
        <div className="plp__head">
          <h1>{t(title)}</h1>
        </div>
        <div className="plp__filters">
          {FILTERS.filter((category) => category === "View all" || products.some((product) => product.cat === category)).map((f) => (
            <button key={f} className={`filter ${filter === f ? "is-active" : ""}`} onClick={() => setFilter(f)}>
              {t(f)}
            </button>
          ))}
          <div className="plp__sort">
            <button className="sort-btn" onClick={() => setSortOpen((o) => !o)}>
              {t("Sort")}: <strong style={{ fontWeight: 600 }}>{t(sort)}</strong> <Icon.chevron />
            </button>
            <div className={`sort-menu ${sortOpen ? "open" : ""}`}>
              {["Featured", "Price: low to high", "Price: high to low"].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setSort(s);
                    setSortOpen(false);
                  }}
                >
                  {t(s)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Stagger className="grid-products" key={filter + sort}>
          {list.map((p) => (
            <ProductCard key={p.id} p={p} onOpen={onOpenProduct} isFav={favs.has(p.id)} onFav={onFav} onAdd={onAdd} />
          ))}
        </Stagger>
        {list.length === 0 && (
          <p style={{ padding: "60px 0", color: "var(--ink-soft)" }}>{t(emptyMessage)}</p>
        )}
      </div>

    </main>
  );
}

/* ---- PRODUCT / PDP ---- */
function AccordionItem({ title, children, defaultOpen }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const inner = useRef(null);
  return (
    <div className={`acc-item ${open ? "open" : ""}`}>
      <button className="acc-head" onClick={() => setOpen((o) => !o)}>
        {title} <span className="plus"></span>
      </button>
      <div
        className="acc-body"
        style={{ maxHeight: open ? (inner.current ? inner.current.scrollHeight + 20 : 300) : 0 }}
      >
        <div className="acc-body__inner" ref={inner}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Product({ p, onOpenProduct, favs, onFav, onAdd }) {
  const { description, price, t } = useLanguage();
  const [color, setColor] = useState(p.swatches[0]);
  const [size, setSize] = useState(null);
  const [shake, setShake] = useState(false);
  const related = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4);

  useEffect(() => {
    window.scrollTo(0, 0);
    setColor(p.swatches[0]);
    setSize(null);
  }, [p.id, p.swatches]);

  const add = () => {
    if (!size) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    onAdd(p, size, color);
  };

  return (
    <main className="section" style={{ paddingTop: 28 }}>
      <div className="wrap">
        <div className="pdp">
          <div className="pdp__gallery">
            <Placeholder tone={p.back.tone} corner label="ON MODEL · HERO" />
            <Placeholder tone={p.front.tone} corner label="PRODUCT · FRONT" />
            <Placeholder tone="sand" corner label="PRODUCT · BACK" />
          </div>

          <div className="pdp__info">
            <h1>{p.name}</h1>
            <div className="pdp__price">{price(p.price)}</div>
            <p className="pdp__desc">{description(p)}</p>

            <div className="pdp__block-label">{t("Colour")}</div>
            <div className="pdp__swatches">
              {p.swatches.map((s) => (
                <button
                  key={s}
                  className={`pdp__swatch ${color === s ? "is-active" : ""}`}
                  style={{ background: SWATCH[s] }}
                  onClick={() => setColor(s)}
                  aria-label={t(s)}
                  aria-pressed={color === s}
                ></button>
              ))}
            </div>

            <div className="pdp__block-label">{t("Size")}</div>
            <div className="pdp__sizes" style={{ animation: shake ? "rise 0.4s" : "none" }}>
              {SIZES.map((s) => (
                <button key={s} className={`size-btn ${size === s ? "is-active" : ""}`} aria-pressed={size === s} onClick={() => setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            {shake && <p style={{ color: "var(--green-deep)", fontSize: 13, marginTop: 10 }}>{t("Please select a size.")}</p>}

            <div className="pdp__cta">
              <button className="btn btn--block btn--lg" onClick={add}>
                {t("Add to Cart")} — {price(p.price)}
              </button>
              <button
                className="btn btn--green btn--block btn--lg"
                onClick={() => {
                  if (size) onAdd(p, size, color, true);
                  else add();
                }}
              >
                {t("Buy Now")}
              </button>
            </div>

            <div className="accordion">
              <AccordionItem title={t("Details & Materials")} defaultOpen>
                {description(p)}
              </AccordionItem>
              <AccordionItem title={t("Shipping, Returns & Exchanges")}>
                {t("Shipping and returns are not available in this demo.")}
              </AccordionItem>
            </div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <Stagger className="sec-head">
            <h2>{t("You might also like")}</h2>
          </Stagger>
          <Stagger className="grid-products">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} onOpen={onOpenProduct} isFav={favs.has(r.id)} onFav={onFav} onAdd={(x) => onAdd(x)} />
            ))}
          </Stagger>
        </div>
      </section>
    </main>
  );
}

/* ---- COLLECTIONS PAGE (editorial full-bleed) ---- */
export function CollectionsPage() {
  const { href, t } = useLanguage();
  return (
    <main>
      <div className="wrap plp__head"><h1>{t("Collections")}</h1></div>
      <Reveal as="div" clip className="collections-page-hero">
        <div className="collections-full">
          {COLLECTIONS.map((c) => (
            <Link className="collection-card" key={c.id} href={href("/collections/" + c.id)}>
              <Placeholder tone={c.tone} corner label={c.label} angle={120} />
              <span className="collection-card__caption">
                <span className="coll-label">{c.name}</span>
                <span className="coll-sub">{c.sub}</span>
              </span>
            </Link>
          ))}
          <Link className="collection-card collection-card--view" href={href("/catalog")}>
            <span>
              {t("Shop the catalog")}
            </span>
          </Link>
        </div>
      </Reveal>
    </main>
  );
}
