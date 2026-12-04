"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function Loading() {
  const { t } = useLanguage();

  return (
    <div className="store-loader" role="status">
      <div aria-hidden="true" className="store-loader__wordmark">LoveReality<sup>®</sup></div>
      <span className="store-loader__track" aria-hidden="true" />
      <span>{t("Loading shop")}</span>
    </div>
  );
}
