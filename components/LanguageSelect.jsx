"use client";

import { useRouter } from "next/navigation";
import { localeCookie, localePath, locales } from "@/lib/locales.mjs";
import { useLanguage } from "./LanguageProvider";

export function LanguageSelect() {
  const router = useRouter();
  const { locale, t } = useLanguage();

  function changeLanguage(event) {
    const nextLocale = event.target.value;
    if (!locales.some(({ code }) => code === nextLocale) || nextLocale === locale) return;

    document.cookie = localeCookie + "=" + nextLocale + "; Path=/; Max-Age=31536000; SameSite=Lax"
      + (window.location.protocol === "https:" ? "; Secure" : "");

    const { pathname, search, hash } = window.location;
    const page = pathname.slice(locale.length + 1) || "/";
    router.push(localePath(nextLocale, page) + search + hash, { scroll: false });
  }

  return (
    <select className="language-select" aria-label={t("Language")} value={locale} onChange={changeLanguage}>
      {locales.map(({ code, language, label }) => (
        <option key={code} value={code} lang={language} aria-label={label}>{code.toUpperCase()}</option>
      ))}
    </select>
  );
}
