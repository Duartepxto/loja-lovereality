"use client";
import { SWATCH } from "@/lib/data";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";

/* ---- Product card ---- */
export function ProductCard({ p, onOpen, isFav, onFav, onAdd }) {
  return (
    <article className="card" onClick={() => onOpen(p)}>
      <div className="card__media">
        <Placeholder className="ph--front" tone={p.front.tone} corner label={p.front.label} />
        <Placeholder className="ph--back" tone={p.back.tone} corner label={p.back.label} angle={100} />
        <span className="card__tag">{p.tag}</span>
        <button
          className={`card__fav ${isFav ? "is-fav" : ""}`}
          aria-label="Save"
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
            Quick Add
          </button>
        </div>
      </div>
      <div className="card__info">
        <div className="card__name">{p.name}</div>
        <div className="card__price">€{p.price}</div>
        <div className="card__swatches">
          {p.swatches.map((s) => (
            <span className="swatch" key={s} style={{ background: SWATCH[s] }}></span>
          ))}
        </div>
      </div>
    </article>
  );
}
