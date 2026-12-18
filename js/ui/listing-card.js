import { t } from "../i18n/index.js";
import { escapeHtml, formatNumber, priceHtml, roomsLabel } from "../lib/format.js";
import { districtName } from "./map.js";
import { photoHtml } from "./photo.js";

export function listingCardHtml(listing, { isCompared }) {
  const facts = [
    `<span><b>${formatNumber(listing.area)}</b> m²</span>`,
    listing.rooms ? `<span><b>${listing.rooms}</b> ${roomsLabel(listing.rooms)}</span>` : "",
    listing.year ? `<span>${t("builtIn")} <b>${listing.year}</b></span>` : "",
  ].join("");

  return `<article class="card${isCompared ? " is-compared" : ""}">
    <button class="card-open" type="button" data-listing="${listing.id}" aria-label="${escapeHtml(listing.title)}">
      <span class="pic">${photoHtml(listing.photos[0], { small: true })}
        <span class="tag">${t("propertyTypes")[listing.type]}</span>
        ${listing.exclusive ? `<span class="tag ex">${t("exclusiveBadge")}</span>` : ""}
      </span>
      <span class="body">
        <span class="price">${priceHtml(listing)}</span>
        <h3>${escapeHtml(listing.title)}</h3>
        <span class="where">${districtName(listing.district)}, ${escapeHtml(listing.street)}</span>
        <span class="facts">${facts}</span>
      </span>
    </button>
    <button class="compare-toggle" type="button" data-compare="${listing.id}" aria-pressed="${isCompared}">${isCompared ? t("compareAdded") : t("compareAdd")}</button>
  </article>`;
}
