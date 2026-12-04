"use client";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { storePolicies } from "@/lib/store-policies";

const WATERMARK_ROW = Array.from({ length: 18 }, () => "LoveReality®").join("   ");
const WATERMARK_ROWS = 50;

/* ---- Footer ---- */
export function Footer() {
  const { href, t } = useLanguage();
  return (
    <footer className="footer">
      <div className="footer__watermark" aria-hidden="true">
        {Array.from({ length: WATERMARK_ROWS }).map((_, i) => (
          <div
            className="footer__watermark-row"
            key={i}
            style={{ transform: `translateX(${Math.round(Math.sin(i * 0.85) * 500) / 100}em)` }}
          >
            {WATERMARK_ROW}
          </div>
        ))}
      </div>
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
