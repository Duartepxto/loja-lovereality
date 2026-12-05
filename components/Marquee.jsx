"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { MARQUEE } from "@/lib/data";

/* ---- Marquee announcement bar ---- */
export function Marquee() {
  const { t } = useLanguage();
  return (
    <div className="marquee">
      <span className="marquee__accessible">{MARQUEE.map(t).join(" · ")}</span>
      <div className="marquee__track" aria-hidden="true">
        {[0, 1].map(group => (
          <div className="marquee__group" key={group}>
            {[0, 1, 2, 3].map(index => (
              <span className="marquee__repeat" key={index}>
                {MARQUEE.map(item => <span className="marquee__item" key={item}>{t(item)}</span>)}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
