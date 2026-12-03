"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { MARQUEE } from "@/lib/data";

/* ---- Marquee announcement bar ---- */
export function Marquee() {
  const { t } = useLanguage();
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="marquee" role="presentation">
      <div className="marquee__track">
        {items.map((item, i) => (
          <span className="marquee__item" key={i}>
            {t(item)}
          </span>
        ))}
      </div>
    </div>
  );
}
