import pt from "./messages/pt.json";
import es from "./messages/es.json";
import { storefrontMessages } from "./messages/storefront";
import { workspaceMessages } from "./messages/workspace";

const dictionaries = { pt: { ...pt, ...storefrontMessages.pt, ...workspaceMessages.pt }, en: {}, es: { ...es, ...storefrontMessages.es, ...workspaceMessages.es } };

export function getMessages(locale) {
  return Object.hasOwn(dictionaries, locale) ? dictionaries[locale] : dictionaries.en;
}

export function translate(locale, message) {
  const messages = getMessages(locale);
  return Object.hasOwn(messages, message) ? messages[message] : message;
}
