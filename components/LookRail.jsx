"use client";

import { useEffect, useRef, useState } from "react";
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
  const frame = useRef(0);

  function stopMomentum() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function move(event) {
    const gesture = drag.current;
    if (!gesture || !event.buttons) return;
    const distance = event.clientX - gesture.startX;
    if (Math.abs(distance) < 6 && !dragged.current) return;

    if (!dragged.current) {
      dragged.current = true;
      rail.current.setPointerCapture(event.pointerId);
    }
    const now = performance.now();
    const elapsed = Math.max(1, now - gesture.lastTime);
    const speed = (gesture.lastX - event.clientX) / elapsed;
    gesture.velocity = .4 * gesture.velocity + .6 * speed;
    gesture.lastTime = now;
    gesture.lastX = event.clientX;
    rail.current.scrollLeft = gesture.startScroll - distance;
  }

  function release() {
    const gesture = drag.current;
    drag.current = null;
    if (!gesture || !dragged.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (performance.now() - gesture.lastTime > 85) return;

    const viewport = rail.current;
    const limit = viewport.scrollWidth - viewport.clientWidth;
    let position = viewport.scrollLeft;
    let velocity = Math.max(-2.8, Math.min(2.8, gesture.velocity));
    let last = performance.now();

    function glide(now) {
      const elapsed = Math.min(now - last, 32);
      last = now;
      position = Math.max(0, Math.min(limit, position + velocity * elapsed));
      viewport.scrollLeft = position;
      velocity *= Math.exp(-elapsed / 140);
      if (Math.abs(velocity) > .035 && position > 0 && position < limit) {
        frame.current = requestAnimationFrame(glide);
      }
    }

    frame.current = requestAnimationFrame(glide);
  }

  return {
    handlers: {
      onPointerDown(event) {
        stopMomentum();
        dragged.current = false;
        if (event.pointerType === "mouse" && event.button === 0) {
          drag.current = {
            startX: event.clientX,
            startScroll: event.currentTarget.scrollLeft,
            lastX: event.clientX,
            lastTime: performance.now(),
            velocity: 0,
          };
        }
      },
      onWheel: stopMomentum,
      onPointerMove: move,
      onPointerUp: release,
      onPointerCancel() { drag.current = null; },
      onPointerLeave() { if (!dragged.current) drag.current = null; },
    },
    stopMomentum,
    preventDragClick(event) {
      if (event.detail && dragged.current) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
  };
}

export function RailControls({ rail, stopMomentum, contentKey }) {
  const { locale } = useLanguage();
  const [previous, next] = labels[locale];
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const viewport = rail.current;
    if (!viewport) return;
    function updateEdges() {
      const start = viewport.scrollLeft <= 1;
      const end = viewport.scrollWidth - viewport.clientWidth - viewport.scrollLeft <= 1;
      setEdges(current => current.start === start && current.end === end ? current : { start, end });
    }
    const observer = new ResizeObserver(updateEdges);
    observer.observe(viewport);
    viewport.addEventListener("scroll", updateEdges, { passive: true });
    updateEdges();
    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", updateEdges);
    };
  }, [rail, contentKey]);

  function step(direction) {
    const viewport = rail.current;
    const card = viewport?.firstElementChild;
    if (!card) return;
    stopMomentum();
    const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
    viewport.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <div className="rail-controls">
    <button type="button" onClick={() => step(-1)} disabled={edges.start} aria-label={previous}>←</button>
    <button type="button" onClick={() => step(1)} disabled={edges.end} aria-label={next}>→</button>
  </div>;
}

export function LookRail() {
  const { locale, href } = useLanguage();
  const rail = useRef(null);
  const { handlers, preventDragClick, stopMomentum } = useRailDrag(rail);
  return <section className="look-section" aria-labelledby="home-lookbook-title">
    <div className="look-heading"><h2 id="home-lookbook-title">Lookbook</h2>
      <RailControls rail={rail} stopMomentum={stopMomentum} />
    </div>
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
