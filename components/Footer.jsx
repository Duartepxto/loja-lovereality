"use client";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { storePolicies } from "@/lib/store-policies";

export function Footer() {
  const { href, t } = useLanguage();
  return (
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
      </div>
    </footer>
  );
}
