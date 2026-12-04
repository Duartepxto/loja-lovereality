"use client";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { useState } from "react";
import { autumnLooks, autumnLookbookPath } from "@/lib/autumn-campaign";
import { storePolicies } from "@/lib/store-policies";

const communityLabels = {
  pt: { title: "Comunidade LR", pause: "Pausar", play: "Animar" },
  en: { title: "LR Community", pause: "Pause", play: "Play" },
  es: { title: "Comunidad LR", pause: "Pausar", play: "Animar" },
};

function CommunityStrip() {
  const { href, locale } = useLanguage();
  const copy = communityLabels[locale];
  const [paused, setPaused] = useState(false);
  return (
    <section className="community" aria-labelledby="community-title">
      <div className="community__heading">
        <h2 id="community-title">{copy.title}</h2>
        <button type="button" className="community__motion" onClick={() => setPaused(!paused)}>{paused ? copy.play : copy.pause}</button>
      </div>
      <div className="community__viewport" data-paused={paused}>
        <div className="community__track">
          <div className="community__row">
            {autumnLooks.map(look => (
              <Link key={look.id} href={href(`${autumnLookbookPath}/${look.id}`)} prefetch={false} aria-label={look.title[locale]}>
                <img src={look.image} alt="" loading="lazy" />
              </Link>
            ))}
          </div>
          <div className="community__row" aria-hidden="true">
            {autumnLooks.map(look => (
              <Link key={look.id} href={href(`${autumnLookbookPath}/${look.id}`)} prefetch={false} tabIndex={-1}>
                <img src={look.image} alt="" loading="lazy" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer({ showCommunity }) {
  const { href, t } = useLanguage();
  return (
    <>
    {showCommunity && <CommunityStrip />}
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <div>
            <div className="footer__brand">
              LoveReality®
              <span className="tag">
                {t("Clothing storefront demo.")}
              </span>
            </div>
          </div>
          <nav className="footer__col" aria-label={t("Footer")}>
            <h5>{t("Explore")}</h5>
            <Link href={href("/catalog")}>{t("Shop")}</Link>
            <Link href={href("/collections")}>{t("Collections")}</Link>
          </nav>
          <nav className="footer__col" aria-label={t("Account")}>
            <h5>{t("Account")}</h5>
            <Link href={href("/account")}>{t("Account")}</Link>
            <Link href={href("/wishlist")}>{t("Wishlist")}</Link>
            <Link href={href("/account/orders")}>{t("Order history")}</Link>
          </nav>
          <nav className="footer__col" aria-label={t("Store policies")}>
            <h5>{t("Store policies")}</h5>
            {Object.entries(storePolicies).map(([id, policy]) => (
              <Link key={id} href={href("/policies/" + id)}>{t(policy.title)}</Link>
            ))}
          </nav>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} LoveReality® — {t("All rights reserved.")}</span>
          <span>EUR €</span>
        </div>
        <div className="footer__signature" aria-hidden="true">LoveReality<sup>®</sup></div>
      </div>
    </footer>
    </>
  );
}
