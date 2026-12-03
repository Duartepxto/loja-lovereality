"use client";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { LanguageSelect } from "@/components/LanguageSelect";
import { useState, useEffect, useRef } from "react";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";

/* ---- Mega-menu panel ---- */
function MegaMenu({ menu, open, onLink, closeMenu }) {
  const { href, t } = useLanguage();
  if (!menu) return null;
  return (
    <div className={`megamenu ${open ? "open" : ""}`}>
      <div className="megamenu__inner">
        <div className="megamenu__col megamenu__big">
          {menu.big.map((b) => (
            <a key={b.label} onClick={() => onLink(b.to, b.label)}>
              {t(b.label)}
            </a>
          ))}
        </div>
        {menu.cols.map((col) => (
          <div className="megamenu__col" key={col.links[0].to}>
            {col.head && <h4>{t(col.head)}</h4>}
            <div className="megamenu__list">
              {col.links.map((l) => (
                <Link key={l.to} href={href("/catalog/" + l.to)} onClick={closeMenu}>
                  {t(l.label)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- Collections hover panel ---- */
function CollectionsMenu({ collections, open, onLink }) {
  const { href, t } = useLanguage();
  if (!open) return null;
  return (
    <div className="megamenu megamenu--collections open">
      <div className="megamenu__collections">
        {collections.map((c) => (
          <Link className="collection-card" key={c.slug} href={href("/collections/" + c.slug)}>
            <Placeholder tone={c.tone} corner label={c.name} angle={120} />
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
export function Header({ light, onNav, onOpenCart, cartCount, favCount, onOpenMenu, categories, collections }) {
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
  const catalogLinks = categories.map(({ slug, name }) => ({ label: name, to: slug }));
  const columns = [];
  for (let index = 0; index < catalogLinks.length; index += 8) {
    columns.push({ head: index === 0 ? "Category" : "", links: catalogLinks.slice(index, index + 8) });
  }
  const menu = hover === "shop" ? {
    big: [{ label: "Shop", to: "shop" }, { label: "Most Wanted", to: "most-wanted" }],
    cols: columns,
  } : hover === "newin" ? {
    big: [{ label: "New Arrivals", to: "new-arrivals" }],
    cols: [],
  } : null;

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
                <Link className="icon-btn" href={href("/account")} aria-label={t("Account")}>
                  <Icon.user />
                </Link>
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
        <MegaMenu menu={menu} open={!!menu} onLink={link} closeMenu={() => setHover(null)} />
        <CollectionsMenu collections={collections} open={hover === "collections"} onLink={link} />
      </div>
      <div className={`scrim ${menu || hover === "collections" ? "show" : ""}`} onMouseEnter={() => setHover(null)}></div>
    </>
  );
}
