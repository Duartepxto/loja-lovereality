"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageProvider";

export function LoaderMark() {
  const { t } = useLanguage();
  return <div className="store-loader" role="status" aria-label={t("Loading shop")}>
    <span className="label-stamp" aria-hidden="true"><i>LR</i><small>LoveReality®</small></span>
  </div>;
}

export function StoreIntro() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("lovereality-intro")) return;
    } catch {}
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      try { sessionStorage.setItem("lovereality-intro", "1"); } catch {}
    }, 1000);
    return () => clearTimeout(timer);
  }, []);
  return visible && <div className="store-intro"><LoaderMark /></div>;
}
