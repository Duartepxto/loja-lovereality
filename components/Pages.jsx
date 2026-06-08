"use client";
/* ============================================================
   LoveReality — pages: Home, Collection (PLP), Product (PDP),
   Collections, Simple
   ============================================================ */
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { PRODUCTS, COLLECTIONS, SIZES, SWATCH, FILTERS } from "@/lib/data";
import { EASE } from "@/lib/motion";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";
import { Reveal, Stagger } from "@/components/Reveal";
import { ProductCard } from "@/components/ProductCard";
import { Newsletter } from "@/components/Newsletter";

/* ---- HERO ---- */
export function Hero({ onNav }) {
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
              New
            </motion.span>
          </span>{" "}
          <span className="word">
            <motion.span initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.28 }}>
              Arrivals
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
          Shop Now <Icon.arrow />
        </motion.button>
      </div>
    </section>
  );
}

/* ---- Editorial banner ---- */
export function Banner({ eyebrow, title, cta, onNav, to, tones }) {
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
        <h3>{title}</h3>
        <button className="btn btn--cream" onClick={() => onNav(to, title)}>
          {cta} <Icon.arrow />
        </button>
      </div>
    </Reveal>
  );
}

/* ---- HOME ---- */
export function Home({ onNav, onOpenProduct, favs, onFav, onAdd }) {
  const newIn = PRODUCTS.slice(0, 4);
  const knit = PRODUCTS.slice(2, 6);
  return (
    <main>
      <Hero onNav={onNav} />

      <section className="section">
        <div className="wrap">
          <Stagger className="sec-head">
            <h2>New In</h2>
            <a onClick={() => onNav("new-arrivals", "New In")}>View all</a>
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
            <h2>Most Wanted</h2>
            <a onClick={() => onNav("most-wanted", "Most Wanted")}>View all</a>
          </Stagger>
          <Stagger className="grid-products">
            {knit.map((p) => (
              <ProductCard key={p.id} p={p} onOpen={onOpenProduct} isFav={favs.has(p.id)} onFav={onFav} onAdd={onAdd} />
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section section--tight">
        <div className="wrap">
          <Stagger className="sec-head">
            <h2>Collections</h2>
            <a onClick={() => onNav("collections", "Collections")}>View all</a>
          </Stagger>
          <Stagger className="collections">
            {COLLECTIONS.map((c) => (
              <figure className="collection-card" key={c.id} onClick={() => onNav("collections", c.name)}>
                <Placeholder tone={c.tone} corner label={c.label} angle={120} />
                <figcaption>{c.name}</figcaption>
              </figure>
            ))}
            <div className="collection-card collection-card--view" onClick={() => onNav("collections", "Collections")}>
              <span>
                View all
                <br />
                Collections
              </span>
            </div>
          </Stagger>
        </div>
      </section>

      <Banner eyebrow="SS26" title="Beachwear" cta="Dive In" to="swimwear" onNav={onNav} tones={["sea", "clay"]} />

      <Newsletter />
    </main>
  );
}

/* ---- COLLECTION / PLP ---- */
export function Collection({ title, onOpenProduct, favs, onFav, onAdd }) {
  const [filter, setFilter] = useState("View all");
  const [sort, setSort] = useState("Featured");
  const [sortOpen, setSortOpen] = useState(false);

  let list = PRODUCTS.filter((p) => filter === "View all" || p.cat === filter);
  if (sort === "Price: low to high") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "Price: high to low") list = [...list].sort((a, b) => b.price - a.price);

  return (
    <main className="plp">
      <div className="wrap">
        <div className="plp__head">
          <h1>{title}</h1>
        </div>
        <div className="plp__filters">
          {FILTERS.map((f) => (
            <button key={f} className={`filter ${filter === f ? "is-active" : ""}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
          <div className="plp__sort">
            <button className="sort-btn" onClick={() => setSortOpen((o) => !o)}>
              Sort: <strong style={{ fontWeight: 600 }}>{sort}</strong> <Icon.chevron />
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
                  {s}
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
          <p style={{ padding: "60px 0", color: "var(--ink-soft)" }}>No pieces here yet — check back soon.</p>
        )}
      </div>

      <section className="section section--tight" style={{ marginTop: 40 }}>
        <Banner eyebrow="SS26" title="The Edit" cta="Shop the look" to="most-wanted" onNav={() => {}} tones={["olive", "sand"]} />
      </section>
      <Newsletter />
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
            <div className="pdp__price">€{p.price}</div>
            <p className="pdp__desc">{p.blurb}</p>

            <div className="pdp__block-label">Colour</div>
            <div className="pdp__swatches">
              {p.swatches.map((s) => (
                <button
                  key={s}
                  className={`pdp__swatch ${color === s ? "is-active" : ""}`}
                  style={{ background: SWATCH[s] }}
                  onClick={() => setColor(s)}
                  aria-label={s}
                ></button>
              ))}
            </div>

            <div className="pdp__block-label">Size</div>
            <div className="pdp__sizes" style={{ animation: shake ? "rise 0.4s" : "none" }}>
              {SIZES.map((s) => (
                <button key={s} className={`size-btn ${size === s ? "is-active" : ""}`} onClick={() => setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            {shake && <p style={{ color: "var(--green-deep)", fontSize: 13, marginTop: 10 }}>Please select a size.</p>}

            <div className="pdp__cta">
              <button className="btn btn--block btn--lg" onClick={add}>
                Add to Cart — €{p.price}
              </button>
              <button
                className="btn btn--green btn--block btn--lg"
                onClick={() => {
                  if (size) onAdd(p, size, color, true);
                  else add();
                }}
              >
                Buy Now
              </button>
            </div>

            <div className="accordion">
              <AccordionItem title="Details & Materials" defaultOpen>
                Garment-dyed, pre-washed and built to soften with wear. 100% organic cotton unless noted. Designed in
                Porto, made responsibly in Portugal.
              </AccordionItem>
              <AccordionItem title="Size Guide">
                Relaxed, true-to-size fit. Between sizes? Size down for a cleaner line, up for the oversized look our
                models wear.
              </AccordionItem>
              <AccordionItem title="Shipping, Returns & Exchanges">
                Worldwide shipping. Free over €120. 30-day easy returns and exchanges — no questions, just send it back.
              </AccordionItem>
            </div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <Stagger className="sec-head">
            <h2>You might also like</h2>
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
export function CollectionsPage({ onNav }) {
  return (
    <main>
      <Reveal as="div" clip className="collections-page-hero">
        <div className="collections-full">
          {COLLECTIONS.map((c) => (
            <figure className="collection-card" key={c.id} onClick={() => onNav("new-arrivals", c.name)}>
              <Placeholder tone={c.tone} corner label={c.label} angle={120} />
              <figcaption>
                <span className="coll-label">{c.name}</span>
                <span className="coll-sub">{c.sub}</span>
              </figcaption>
            </figure>
          ))}
          <div className="collection-card collection-card--view" onClick={() => onNav("new-arrivals", "Shop All")}>
            <span>
              View all
              <br />
              Collections
            </span>
          </div>
        </div>
      </Reveal>
      <Newsletter />
    </main>
  );
}

/* ---- SIMPLE (Members / Stores) ---- */
export function Simple({ title, body, onNav }) {
  return (
    <main className="section" style={{ minHeight: "60vh" }}>
      <div className="wrap">
        <Reveal>
          <span className="eyebrow" style={{ color: "var(--green)" }}>
            LoveReality®
          </span>
          <h1 className="display" style={{ fontSize: "clamp(40px,7vw,96px)", margin: "12px 0 20px" }}>
            {title}
          </h1>
          <p style={{ maxWidth: "52ch", color: "var(--ink-soft)", fontSize: 18 }}>{body}</p>
          <button className="btn btn--lg" style={{ marginTop: 30 }} onClick={() => onNav("new-arrivals", "Shop")}>
            Shop New In <Icon.arrow />
          </button>
        </Reveal>
      </div>
      <Newsletter />
    </main>
  );
}
