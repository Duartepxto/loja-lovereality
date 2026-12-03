import pt from "./messages/pt.json";
import es from "./messages/es.json";

const dictionaries = { pt, en: {}, es };

export function getMessages(locale) {
  return Object.hasOwn(dictionaries, locale) ? dictionaries[locale] : dictionaries.en;
}

export function translate(locale, message) {
  const messages = getMessages(locale);
  return Object.hasOwn(messages, message) ? messages[message] : message;
}
