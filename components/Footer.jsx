"use client";
import { FOOTER } from "@/lib/data";

const WATERMARK_ROW = Array.from({ length: 18 }, () => "LoveReality®").join("   ");
const WATERMARK_ROWS = 50;

/* ---- Footer ---- */
export function Footer({ onNav }) {
  return (
    <footer className="footer">
      <div className="footer__watermark" aria-hidden="true">
        {Array.from({ length: WATERMARK_ROWS }).map((_, i) => (
          <div
            className="footer__watermark-row"
            key={i}
            style={{ transform: `translateX(${Math.sin(i * 0.85) * 5}em)` }}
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
                Clothing for people who romanticise the ordinary. Made slow, worn often, near the sea.
              </span>
            </div>
          </div>
          {FOOTER.map((c) => (
            <div className="footer__col" key={c.head}>
              <h5>{c.head}</h5>
              {c.links.map((l) => (
                <a key={l} onClick={() => onNav("new-arrivals", l)}>
                  {l}
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} LoveReality® — All rights reserved.</span>
          <span>Made on the coast · EUR €</span>
        </div>
      </div>
    </footer>
  );
}
