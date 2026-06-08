import { MARQUEE } from "@/lib/data";

/* ---- Marquee announcement bar ---- */
export function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="marquee" role="presentation">
      <div className="marquee__track">
        {items.map((t, i) => (
          <span className="marquee__item" key={i}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
