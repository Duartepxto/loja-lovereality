"use client";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { LanguageSelect } from "@/components/LanguageSelect";
import { useState, useEffect, useRef } from "react";
import { SHOP_MENU, NEWIN_MENU, COLLECTIONS } from "@/lib/data";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";

/* ---- Mega-menu panel ---- */
function MegaMenu({ menu, open, onLink }) {
  const { t } = useLanguage();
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
            <h4>{t(col.head)}</h4>
            <div className="megamenu__list">
              {col.links.map((l) => (
                <a key={l.label} onClick={() => onLink(l.to, l.label)}>
                  {t(l.label)}
                  {l.tag && <span className="tag">{t(l.tag)}</span>}
                </a>
              ))}
            </div>
          </div>
        ))}
        <figure className="megamenu__promo" onClick={() => onLink("new-arrivals", "New Arrivals")}>
          <Placeholder tone={menu.promo.tone} corner label={menu.promo.label} angle={130} />
          <figcaption>{t(menu.promo.caption)}</figcaption>
        </figure>
      </div>
    </div>
  );
}

/* ---- Collections hover panel ---- */
function CollectionsMenu({ open, onLink }) {
  const { href, t } = useLanguage();
  if (!open) return null;
  return (
    <div className="megamenu megamenu--collections open">
      <div className="megamenu__collections">
        {COLLECTIONS.map((c) => (
          <Link className="collection-card" key={c.id} href={href("/collections/" + c.id)}>
            <Placeholder tone={c.tone} corner label={c.label} angle={120} />
            <span className="collection-card__caption">{c.name}</span>
          </Link>
        ))}
        <div className="collection-card collection-card--view" onClick={() => onLink("collections", "Collections")}>
          <span>
            {t("View all")}
            <br />
            {t("Collections")}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---- Header ---- */
export function Header({ light, onNav, onOpenCart, cartCount, favCount, onOpenMenu }) {
  const { href, t } = useLanguage();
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
          <nav className="nav" aria-label={t("Main navigation")}>
            <div className="nav__group">
              <button className="icon-btn menu-toggle" onClick={onOpenMenu} aria-label={t("Menu")}>
                <Icon.menu />
              </button>
              <span onMouseEnter={() => enter("shop")} onMouseLeave={leave}>
                <button
                  className={`nav__link ${hover === "shop" ? "is-active" : ""}`}
                  onClick={() => link("shop", "Shop")}
                >
                  {t("Shop")}
                </button>
              </span>
              <span onMouseEnter={() => enter("newin")} onMouseLeave={leave}>
                <button
                  className={`nav__link ${hover === "newin" ? "is-active" : ""}`}
                  onClick={() => link("new-arrivals", "New In")}
                >
                  {t("New In")}
                </button>
              </span>
              <span onMouseEnter={() => enter("collections")} onMouseLeave={leave}>
                <button
                  className={`nav__link ${hover === "collections" ? "is-active" : ""}`}
                  onClick={() => link("collections", "Collections")}
                >
                  {t("Collections")}
                </button>
              </span>
            </div>

            <Link className="brand" href={href()}>
              LoveReality<sup>®</sup>
            </Link>

            <div className="nav__group nav__group--right">
              <div className="nav__icons">
                <LanguageSelect />
                <button
                  className="icon-btn"
                  aria-label={t("Wishlist")}
                  onClick={() => link("wishlist", "Wishlist")}
                >
                  <Icon.heart />
                  {favCount > 0 && <span className="cart-count">{favCount}</span>}
                </button>
                <button className="icon-btn" aria-label={t("Cart")} onClick={onOpenCart}>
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
