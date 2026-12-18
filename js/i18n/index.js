import pl from "./pl.js";
import en from "./en.js";
import de from "./de.js";
import uk from "./uk.js";
import ru from "./ru.js";

const dictionaries = { pl, en, de, uk, ru };
const locales = { pl: "pl-PL", en: "en-GB", de: "de-DE", uk: "uk-UA", ru: "ru-RU" };

let current = "pl";

export const getLanguage = () => current;
export const getLocale = () => locales[current];

// Falls back to Polish, so a key missing in a translation never shows up as "undefined".
export const t = (key) => dictionaries[current][key] ?? dictionaries.pl[key];

export function setLanguage(lang) {
  current = dictionaries[lang] ? lang : "pl";
  document.documentElement.lang = current;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const text = t(el.dataset.i18n);
    if (typeof text === "string") el.textContent = text;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
}
