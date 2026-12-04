"use client";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { communityPhotos } from "@/lib/community-photos";
import { storePolicies } from "@/lib/store-policies";

const communityLabels = {
  pt: "Comunidade LR",
  en: "LR Community",
  es: "Comunidad LR",
};

function CommunityStrip({ products }) {
  const { href, locale } = useLanguage();
  const catalog = new Map(products.map(product => [product.id, product]));
  const photos = communityPhotos.filter(photo => catalog.has(photo.product));
  if (!photos.length) return null;

  return (
    <section className="community" aria-labelledby="community-title">
      <h2 className="rail-overlay-title" id="community-title">{communityLabels[locale]}</h2>
      <div className="community__viewport" style={{ "--community-photo-width": Math.max(18, 100 / photos.length) + "vw" }}>
        <div className="community__track">
          {[false, true].map(duplicate => (
            <div className="community__row" key={String(duplicate)} aria-hidden={duplicate || undefined}>
              {photos.map(photo => (
                <Link
                  key={photo.id}
                  href={href("/products/" + photo.product)}
                  prefetch={false}
                  tabIndex={duplicate ? -1 : undefined}
                  aria-label={duplicate ? undefined : photo.title[locale] + " · " + catalog.get(photo.product).name}
                >
                  <img src={`/community/${photo.id}.webp`} alt="" loading="lazy" />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer({ communityProducts }) {
  const { href, t } = useLanguage();
  return (
    <>
      <CommunityStrip products={communityProducts} />
      <div className="footer-reveal">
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
      </div>
    </>
  );
}
