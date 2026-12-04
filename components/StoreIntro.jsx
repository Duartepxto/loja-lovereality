"use client";

import { useLanguage } from "./LanguageProvider";

export function LoaderMark() {
  const { t } = useLanguage();
  return (
    <div className="store-loader" role="status" aria-label={t("Loading shop")}>
      <span className="store-loader__wordmark" aria-hidden="true">LoveReality<sup>®</sup></span>
      <span className="store-loader__track" aria-hidden="true" />
    </div>
  );
}
