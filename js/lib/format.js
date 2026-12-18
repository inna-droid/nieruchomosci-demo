import { getLanguage, getLocale, t } from "../i18n/index.js";

export const formatNumber = (value) => Math.round(value).toLocaleString(getLocale());

// Ukrainian and Russian readers expect the złoty written in Cyrillic.
export const currency = () => (["uk", "ru"].includes(getLanguage()) ? "зл" : "zł");

export const pricePerSquareMetre = (listing) => listing.price / listing.area;

export function priceHtml(listing) {
  const amount = `${formatNumber(listing.price)} ${currency()}`;
  if (listing.deal === "rent") return `${amount} <small>${t("perMonth")}</small>`;
  return `${amount} <small>${formatNumber(pricePerSquareMetre(listing))} ${currency()}/m²</small>`;
}

// Slavic plural forms: 1 room / 2–4 rooms / 5+ rooms. Simplified for 1–10 rooms, which covers our listings.
export function roomsLabel(count) {
  const [one, few, many] = t("roomForms");
  if (count === 1) return one;
  return count < 5 ? few : many;
}

export const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
  );
