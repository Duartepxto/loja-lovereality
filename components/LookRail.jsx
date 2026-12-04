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

export function useRailDrag(rail) {
  const drag = useRef(null);
  const dragged = useRef(false);
  function move(event) {
    if (!drag.current || !event.buttons) return;
    const distance = event.clientX - drag.current.x;
    if (Math.abs(distance) < 6 && !dragged.current) return;
    dragged.current = true;
    rail.current.setPointerCapture(event.pointerId);
    rail.current.scrollLeft = drag.current.left - distance;
  }
  return {
    handlers: {
      onPointerDown(event) {
        dragged.current = false;
        if (event.pointerType === "mouse" && event.button === 0) {
          drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft };
        }
      },
      onPointerMove: move,
      onPointerUp() { drag.current = null; },
      onPointerCancel() { drag.current = null; },
      onPointerLeave() { if (!dragged.current) drag.current = null; },
    },
    preventDragClick(event) {
      if (event.detail && dragged.current) event.preventDefault();
    },
  };
}

export function LookRail() {
  const { locale, href } = useLanguage();
  const [previous, next] = labels[locale];
  const rail = useRef(null);
  const { handlers, preventDragClick } = useRailDrag(rail);
  function step(direction) {
    rail.current.scrollBy({ left: direction * (rail.current.firstElementChild.offsetWidth + parseFloat(getComputedStyle(rail.current).columnGap)),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <section className="look-section" aria-labelledby="home-lookbook-title">
    <div className="look-heading"><h2 id="home-lookbook-title">Lookbook</h2><div>
      <button onClick={() => step(-1)} aria-label={previous}>←</button>
      <button onClick={() => step(1)} aria-label={next}>→</button>
    </div></div>
    <div className="look-strip" ref={rail}
      {...handlers}>
      {autumnLooks.map(look => (
        <Link key={look.id} href={href(`${autumnLookbookPath}/${look.id}`)} aria-label={look.title[locale]} prefetch={false} draggable={false}
          onClick={preventDragClick}>
          <img src={look.image} alt="" loading="lazy" draggable="false" />
        </Link>
      ))}
    </div>
  </section>;
}
