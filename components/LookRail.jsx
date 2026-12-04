"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { autumnLooks } from "@/lib/autumn-campaign";
import { Icon } from "./icons";

const labels = {
  pt: ["Anterior", "Seguinte", "Peças do look"],
  en: ["Previous", "Next", "Shop the look"],
  es: ["Anterior", "Siguiente", "Prendas del look"],
};

export function LookRail({ products }) {
  const { locale, href, price, t } = useLanguage();
  const [previous, next, pieces] = labels[locale];
  const rail = useRef(null);
  const dialog = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const [selected, setSelected] = useState(null);
  function step(direction) {
    rail.current.scrollBy({ left: direction * (rail.current.firstElementChild.offsetWidth + 4),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  function move(event) {
    if (!drag.current || !event.buttons) return;
    const distance = event.clientX - drag.current.x;
    if (Math.abs(distance) < 6 && !dragged.current) return;
    dragged.current = true;
    rail.current.setPointerCapture(event.pointerId);
    rail.current.scrollLeft = drag.current.left - distance;
  }
  return <section className="look-section">
    <div className="look-heading"><h2>Lookbook</h2><div>
      <button onClick={() => step(-1)} aria-label={previous}>←</button>
      <button onClick={() => step(1)} aria-label={next}>→</button>
    </div></div>
    <div className="look-strip" ref={rail}
      onPointerDown={e => { dragged.current = false; if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft }; }}
      onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      onPointerLeave={() => { if (!dragged.current) drag.current = null; }}>
      {autumnLooks.map(look => <button key={look.id} onClick={e => {
        if (e.detail && dragged.current) return;
        setSelected(look); dialog.current.showModal();
      }}>
        <img src={look.image} alt={look.alt[locale]} loading="lazy" draggable="false" />
        <span>{look.title[locale]} <b aria-hidden="true">↗</b></span>
      </button>)}
    </div>
    <dialog ref={dialog} className="look-dialog" aria-labelledby="selected-look" onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}>
      {selected && <div className="look-detail">
        <img className="look-detail__portrait" src={selected.image} alt={selected.alt[locale]} />
        <div><button autoFocus className="look-close icon-btn" aria-label={t("Close")} onClick={() => dialog.current.close()}><Icon.close /></button>
          <h2 id="selected-look">{selected.title[locale]}</h2><h3>{pieces}</h3>
          {selected.products.map(id => {
            const product = products.find(item => item.id === id);
            return product && <Link key={id} href={href("/products/" + id)} onClick={() => dialog.current.close()}>
              {product.images[0] && <img src={product.images[0].url} alt="" />}
              <span>{product.name}<small>{price(product.priceCents / 100)}</small></span><b>↗</b>
            </Link>;
          })}
        </div>
      </div>}
    </dialog>
  </section>;
}
