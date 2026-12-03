"use client";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { SWATCH } from "@/lib/data";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";

/* ---- Product card ---- */
export function ProductCard({ p, onOpen, isFav, onFav, onAdd }) {
  const { href, price, t } = useLanguage();
  return (
    <article className="card" onClick={() => onOpen(p)}>
      <div className="card__media">
        <Placeholder className="ph--front" tone={p.front.tone} corner label={p.front.label} />
        <Placeholder className="ph--back" tone={p.back.tone} corner label={p.back.label} angle={100} />
        <span className="card__tag">{t(p.tag)}</span>
        <button
          className={`card__fav ${isFav ? "is-fav" : ""}`}
          aria-label={t("Save")}
          aria-pressed={isFav}
          onClick={(e) => {
            e.stopPropagation();
            onFav(p.id);
          }}
        >
          <Icon.heart />
        </button>
        <div className="card__quick">
          <button
            className="btn btn--outline-cream"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(p);
            }}
          >
            {t("Quick Add")}
          </button>
        </div>
      </div>
      <div className="card__info">
        <div className="card__name">
          <Link href={href("/products/" + p.id)} onClick={(event) => event.stopPropagation()}>{p.name}</Link>
        </div>
        <div className="card__price">{price(p.price)}</div>
        <div className="card__swatches">
          {p.swatches.map((s) => (
            <span className="swatch" key={s} style={{ background: SWATCH[s] }}></span>
          ))}
        </div>
      </div>
    </article>
  );
}
