"use client";

import { createContext, useContext } from "react";
import { localePath } from "@/lib/locales.mjs";

const LanguageContext = createContext(null);

export function LanguageProvider({ locale, language, messages, children }) {
  const currency = new Intl.NumberFormat(language === "en" ? "en-IE" : language, {
    style: "currency",
    currency: "EUR",
  });
  const t = (message) => Object.hasOwn(messages, message) ? messages[message] : message;
  const description = (product) => messages.productDescriptions?.[product.id] ?? product.blurb;

  return (
    <LanguageContext.Provider value={{
      locale, t, description, href: (path) => localePath(locale, path),
      price: (amount) => currency.format(amount),
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
