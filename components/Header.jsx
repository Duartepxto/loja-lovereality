"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useLanguage } from "./LanguageProvider";
import { LanguageSelect } from "./LanguageSelect";
import { Icon } from "./icons";
import { autumnCollection, autumnLookbookPath, autumnCollectionBanner } from "@/lib/autumn-campaign";

export function Header({ onOpenCart, cartCount, favCount, categories, collections }) {
  const { href, t } = useLanguage();
  const [panel, setPanel] = useState(null);
  const header = useRef(null);
  const trigger = useRef(null);
  const close = () => setPanel(null);
  function toggle(event, name) {
    trigger.current = event.currentTarget;
    setPanel(panel === name ? null : name);
  }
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
    <header className="header shop-header" ref={header}>
      <nav className="nav wrap" aria-label={t("Main navigation")}>
        <div className="nav__group">
          <button className="icon-btn menu-toggle" aria-label={t("Menu")} aria-expanded={panel === "mobile"} onClick={e => toggle(e, "mobile")}><Icon.menu /></button>
          <button className="nav__link" aria-expanded={panel === "shop"} onClick={e => toggle(e, "shop")}>{t("Shop")}</button>
          <Link className="nav__link" href={href("/catalog/new-arrivals")} onClick={close}>{t("New In")}</Link>
          <button className="nav__link" aria-expanded={panel === "collections"} onClick={e => toggle(e, "collections")}>{t("Collections")}</button>
        </div>
        <Link className="brand" href={href()} onClick={close}>LoveReality<sup>®</sup></Link>
        <div className="nav__icons">
          <LanguageSelect />
          <Link className="icon-btn account-icon" href={href("/account")} onClick={close} aria-label={t("Account")}><Icon.user /></Link>
          <Link className="icon-btn" href={href("/wishlist")} onClick={close} aria-label={t("Wishlist")}><Icon.heart />{favCount > 0 && <span className="cart-count">{favCount}</span>}</Link>
          <button className="icon-btn" aria-label={t("Cart")} onClick={() => {close(); onOpenCart();}}><Icon.bag />{cartCount > 0 && <span className="cart-count">{cartCount}</span>}</button>
        </div>
      </nav>
      {panel && <nav className="shop-menu" aria-label={t("Menu")}>
        <div className="shop-menu__primary">
          <Link href={href("/catalog")} onClick={close}>{t("Shop")}</Link>
          <Link href={href("/catalog/new-arrivals")} onClick={close}>{t("New Arrivals")}</Link>
          <Link href={href("/catalog/most-wanted")} onClick={close}>{t("Most Wanted")}</Link>
          <Link href={href("/collections")} onClick={close}>{t("Collections")}</Link>
          {panel === "mobile" && <Link href={href("/account")} onClick={close}>{t("Account")}</Link>}
        </div>
        <div className="shop-menu__links">
          {panel !== "collections" && categories.map(c => <Link key={c.slug} href={href("/catalog/" + c.slug)} onClick={close}>{c.name}</Link>)}
          {panel !== "shop" && collections.map(c => <Link key={c.slug} href={href("/collections/" + c.slug)} onClick={close}>{c.name}</Link>)}
        </div>
        {campaign && <Link className="shop-menu__photo" href={href(autumnLookbookPath)} onClick={close}><img src={autumnCollectionBanner} alt="" /><span>Lookbook ↗</span></Link>}
      </nav>}
    </header>
  );
}
