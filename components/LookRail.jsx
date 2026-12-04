"use client";

import { useRef } from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { autumnLooks, autumnLookbookPath } from "@/lib/autumn-campaign";

const labels = {
  pt: ["Anterior", "Seguinte"],
  en: ["Previous", "Next"],
  es: ["Anterior", "Siguiente"],
};

export function LookRail() {
  const { locale, href } = useLanguage();
  const [previous, next] = labels[locale];
  const rail = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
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
      {autumnLooks.map(look => (
        <Link key={look.id} href={href(`${autumnLookbookPath}/${look.id}`)} prefetch={false} draggable={false}
          onClick={event => {
            if (event.detail && dragged.current) event.preventDefault();
          }}>
          <img src={look.image} alt="" loading="lazy" draggable="false" />
          <span>{look.title[locale]} <b aria-hidden="true">↗</b></span>
        </Link>
      ))}
    </div>
  </section>;
}
