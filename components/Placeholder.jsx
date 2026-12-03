"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { TONES } from "@/lib/data";

/* ---- Editorial placeholder ---- */
export function Placeholder({ tone = "sand", label, corner, angle = 115, className = "" }) {
  const { t: translate } = useLanguage();
  const t = TONES[tone] || TONES.sand;
  return (
    <div
      className={`ph ${className}`}
      data-corner={corner ? "1" : undefined}
      style={{ color: t.ink, "--stripe-angle": angle + "deg" }}
    >
      <div className="ph__fill" style={{ background: `linear-gradient(150deg, ${t.a}, ${t.b})` }}></div>
      <div className="ph__stripe"></div>
      <div className="ph__grain"></div>
      {label && <div className="ph__label">{translate(label)}</div>}
    </div>
  );
}
