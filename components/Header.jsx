"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useLanguage } from "./LanguageProvider";
import { LanguageSelect } from "./LanguageSelect";
import { Icon } from "./icons";
import { autumnCollection, autumnCollectionBanner, autumnLookbookPath } from "@/lib/autumn-campaign";

export function Header({ overlayOnHome, onOpenCart, cartCount, favCount, categories, collections }) {
  const { href, t } = useLanguage();
  const [panel, setPanel] = useState(null);
  const [atTop, setAtTop] = useState(false);
  const header = useRef(null);
  const trigger = useRef(null);
  const close = () => setPanel(null);
  function hover(event, name) {
    if (event.pointerType !== "mouse") return;
    trigger.current = event.currentTarget;
    setPanel(name);
  }
  function toggle(event, name) {
    trigger.current = event.currentTarget;
    setPanel(panel === name ? null : name);
  }
  useEffect(() => {
    if (!overlayOnHome) return;
    const update = () => setAtTop(window.scrollY <= 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [overlayOnHome]);

  useEffect(() => {
    if (!panel) return;
    function outside(event) {
      if (!header.current?.contains(event.target)) setPanel(null);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setPanel(null);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("popstate", close);
    };
  }, [panel]);
  const campaign = collections.find(c => c.slug === autumnCollection);
  return (
    <header className={`header shop-header${overlayOnHome && atTop && !panel ? " shop-header--over-hero" : ""}`} ref={header} onPointerLeave={e => { if (e.pointerType === "mouse" && panel !== "mobile") close(); }}>
      <nav className="nav wrap" aria-label={t("Main navigation")}>
        <div className="nav__group" onKeyDown={e => {
          if (e.key !== "ArrowDown" || !e.target.dataset.panel) return;
          e.preventDefault(); trigger.current = e.target; setPanel(e.target.dataset.panel);
          requestAnimationFrame(() => header.current?.querySelector(".shop-menu a")?.focus());
        }}>
          <button className="icon-btn menu-toggle" aria-label={t("Menu")} aria-expanded={panel === "mobile"} onClick={e => toggle(e, "mobile")}><Icon.menu /></button>
          <Link href={href("/catalog")} data-panel="shop" onPointerEnter={e => hover(e, "shop")} className="nav__link" aria-expanded={panel === "shop"} onClick={close}>{t("Shop")}</Link>
          <Link className="nav__link" href={href("/catalog/new-arrivals")} data-panel="new" onPointerEnter={e => hover(e, "new")} onClick={close}>{t("New In")}</Link>
          <Link href={href("/collections")} data-panel="collections" onPointerEnter={e => hover(e, "collections")} className="nav__link" aria-expanded={panel === "collections"} onClick={close}>{t("Collections")}</Link>
        </div>
        <Link className="brand" href={href()} onClick={close}>LoveReality<sup>®</sup></Link>
        <div className="nav__icons" onPointerEnter={e => { if (e.pointerType === "mouse") close(); }}>
          <LanguageSelect />
          <Link className="icon-btn account-icon" href={href("/account")} onClick={close} aria-label={t("Account")}><Icon.user /></Link>
          <Link className="icon-btn" href={href("/wishlist")} onClick={close} aria-label={t("Wishlist")}><Icon.heart />{favCount > 0 && <span className="cart-count">{favCount}</span>}</Link>
          <button className="icon-btn" aria-label={t("Cart")} onClick={() => {close(); onOpenCart();}}><Icon.bag />{cartCount > 0 && <span className="cart-count">{cartCount}</span>}</button>
        </div>
      </nav>
      {panel && panel !== "collections" && <nav className="shop-menu" aria-label={t("Menu")}>
        {(panel === "shop" || panel === "mobile") && <section><h2>{t("Category")}</h2>
          <div className="menu-categories">{categories.map(c => <Link key={c.slug} href={href("/catalog/" + c.slug)} onClick={close}>{c.name}</Link>)}</div>
          <Link className="menu-all" href={href("/catalog")} onClick={close}>{t("View all")} ↗</Link>
        </section>}
        {(panel === "new" || panel === "mobile") && <section><h2>{t("New In")}</h2>
          <Link href={href("/catalog/new-arrivals")} onClick={close}>{t("New Arrivals")} ↗</Link>
          {campaign && <Link href={href("/collections/" + campaign.slug)} onClick={close}>Última Volta</Link>}
        </section>}
        {panel === "mobile" && <section><h2>{t("Collections")}</h2>
          {collections.map(c => <Link key={c.slug} href={href("/collections/" + c.slug)} onClick={close}>{c.slug === autumnCollection ? "Última Volta · " : ""}{c.name}</Link>)}
          {campaign && <Link href={href(autumnLookbookPath)} onClick={close}>Lookbook</Link>}
          <Link className="menu-all" href={href("/collections")} onClick={close}>{t("View all")}</Link>
        </section>}
        {campaign && panel === "shop" && <Link className="menu-campaign" href={href("/collections/" + campaign.slug)} onClick={close}>
          <img src="/autumn/ultima-volta/chapeus.webp" alt="" /><span>Última Volta ↗</span>
        </Link>}
        {panel === "mobile" && <Link href={href("/account")} onClick={close}>{t("Account")}</Link>}
      </nav>}
      {panel === "collections" && (
        <nav className="shop-menu collection-menu" aria-label={t("Collections")}>
          {collections.map(collection => (
            <Link key={collection.slug} className="collection-menu__card" href={href("/collections/" + collection.slug)} onClick={close}>
              {collection.slug === autumnCollection && <img src={autumnCollectionBanner} alt="" />}
              <span>{collection.slug === autumnCollection ? "Última Volta" : collection.name}</span>
            </Link>
          ))}
          {campaign && (
            <Link className="collection-menu__card" href={href(autumnLookbookPath)} onClick={close}>
              <img src="/autumn/ultima-volta/campanha-look-noite.webp" alt="" />
              <span>Lookbook</span>
            </Link>
          )}
          <Link className="collection-menu__card collection-menu__all" href={href("/collections")} onClick={close}>{t("View all")}</Link>
        </nav>
      )}
    </header>
  );
}
