export const locales = [
  { code: "pt", language: "pt-PT", label: "Português" },
  { code: "en", language: "en", label: "English" },
  { code: "es", language: "es", label: "Español" },
];

export const defaultLocale = "pt";
export const localeCookie = "lovereality-language";

export function localePath(locale, path = "/") {
  return "/" + locale + (path === "/" ? "" : path);
}
