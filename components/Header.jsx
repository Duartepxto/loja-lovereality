"use client";
import { useState, useEffect, useRef } from "react";
import { SHOP_MENU, NEWIN_MENU, COLLECTIONS } from "@/lib/data";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";

/* ---- Mega-menu panel ---- */
function MegaMenu({ menu, open, onLink }) {
  if (!menu) return null;
  return (
    <div className={`megamenu ${open ? "open" : ""}`}>
      <div className="megamenu__inner">
        <div className="megamenu__col megamenu__big">
          {menu.big.map((b) => (
            <a key={b.label} onClick={() => onLink(b.to, b.label)}>
              {b.label}
            </a>
          ))}
        </div>
        {menu.cols.map((col) => (
          <div className="megamenu__col" key={col.head}>
            <h4>{col.head}</h4>
            <div className="megamenu__list">
              {col.links.map((l) => (
                <a key={l.label} onClick={() => onLink(l.to, l.label)}>
                  {l.label}
                  {l.tag && <span className="tag">{l.tag}</span>}
                </a>
              ))}
            </div>
          </div>
        ))}
        <figure className="megamenu__promo" onClick={() => onLink("new-arrivals", "New Arrivals")}>
          <Placeholder tone={menu.promo.tone} corner label={menu.promo.label} angle={130} />
          <figcaption>{menu.promo.caption}</figcaption>
        </figure>
      </div>
    </div>
  );
}

/* ---- Collections hover panel ---- */
function CollectionsMenu({ open, onLink }) {
  if (!open) return null;
  return (
    <div className="megamenu megamenu--collections open">
      <div className="megamenu__collections">
        {COLLECTIONS.map((c) => (
          <figure className="collection-card" key={c.id} onClick={() => onLink("collections", c.name)}>
            <Placeholder tone={c.tone} corner label={c.label} angle={120} />
            <figcaption>{c.name}</figcaption>
          </figure>
        ))}
        <div className="collection-card collection-card--view" onClick={() => onLink("collections", "Collections")}>
          <span>
            View all
            <br />
            Collections
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---- Header ---- */
export function Header({ light, onNav, onOpenCart, cartCount, favCount, onOpenMenu }) {
  const [scrolled, setScrolled] = useState(false);
  const [hover, setHover] = useState(null); // 'shop' | 'newin' | null
  const closeTimer = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isLight = light && !scrolled && !hover;
  const enter = (k) => {
    clearTimeout(closeTimer.current);
    setHover(k);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setHover(null), 120);
  };

  const link = (to, label) => {
    setHover(null);
    onNav(to, label);
  };
  const menu = hover === "shop" ? SHOP_MENU : hover === "newin" ? NEWIN_MENU : null;

  return (
    <>
      <header className={`header ${isLight ? "is-light" : ""} ${scrolled ? "is-scrolled" : ""}`}>
        <div className="wrap">
          <nav className="nav">
            <div className="nav__group">
              <button className="icon-btn menu-toggle" onClick={onOpenMenu} aria-label="Menu">
                <Icon.menu />
              </button>
              <span onMouseEnter={() => enter("shop")} onMouseLeave={leave}>
                <button
                  className={`nav__link ${hover === "shop" ? "is-active" : ""}`}
                  onClick={() => link("new-arrivals", "Shop")}
                >
                  Shop
                </button>
              </span>
              <span onMouseEnter={() => enter("newin")} onMouseLeave={leave}>
                <button
                  className={`nav__link ${hover === "newin" ? "is-active" : ""}`}
                  onClick={() => link("new-arrivals", "New In")}
                >
                  New In
                </button>
              </span>
              <span onMouseEnter={() => enter("collections")} onMouseLeave={leave}>
                <button
                  className={`nav__link ${hover === "collections" ? "is-active" : ""}`}
                  onClick={() => link("collections", "Collections")}
                >
                  Collections
                </button>
              </span>
            </div>

            <a
              className="brand"
              onClick={() => onNav("home")}
              href="#"
              onClickCapture={(e) => e.preventDefault()}
            >
              LoveReality<sup>®</sup>
            </a>

            <div className="nav__group nav__group--right">
              <div className="nav__icons">
                <button className="icon-btn" aria-label="Account">
                  <Icon.user />
                </button>
                <button
                  className="icon-btn"
                  aria-label="Wishlist"
                  onClick={() => link("new-arrivals", "Wishlist")}
                >
                  <Icon.heart />
                  {favCount > 0 && <span className="cart-count">{favCount}</span>}
                </button>
                <button className="icon-btn" aria-label="Cart" onClick={onOpenCart}>
                  <Icon.bag />
                  {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
                </button>
              </div>
            </div>
          </nav>
        </div>
      </header>

      <div onMouseEnter={() => clearTimeout(closeTimer.current)} onMouseLeave={leave}>
        <MegaMenu menu={menu} open={!!menu} onLink={link} />
        <CollectionsMenu open={hover === "collections"} onLink={link} />
      </div>
      <div className={`scrim ${menu || hover === "collections" ? "show" : ""}`} onMouseEnter={() => setHover(null)}></div>
    </>
  );
}
