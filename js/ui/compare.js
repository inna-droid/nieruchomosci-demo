import { t } from "../i18n/index.js";
import { currency, escapeHtml, formatNumber, pricePerSquareMetre } from "../lib/format.js";
import { monthlyPayment } from "../lib/mortgage.js";
import { MAX_COMPARED } from "../state.js";
import { districtName } from "./map.js";
import { photoHtml } from "./photo.js";

const $ = (id) => document.getElementById(id);
const dialog = $("compare-dialog");

const shorten = (text, max = 34) => (text.length > max ? `${text.slice(0, max - 2)}…` : text);

export function renderCompareBar(compared, { onRemove, limitReached = false }) {
  $("compare-bar").classList.toggle("show", compared.length > 0);
  document.body.style.paddingBottom = compared.length ? "70px" : "";

  const notice = limitReached ? `<em class="compare-limit">${t("compareLimit")}</em>` : "";
  $("compare-pills").innerHTML =
    notice +
    compared
      .map(
        (listing) =>
          `<span>${escapeHtml(shorten(listing.title))}<button type="button" aria-label="×" data-remove="${listing.id}">×</button></span>`,
      )
      .join("");
  $("compare-pills")
    .querySelectorAll("[data-remove]")
    .forEach((button) => button.addEventListener("click", () => onRemove(Number(button.dataset.remove))));

  $("compare-open").textContent = `${t("compareOpen")} (${compared.length}/${MAX_COMPARED})`;
}

function compareTableHtml(compared) {
  const allForSale = compared.every((listing) => listing.deal === "sale");
  const cheapest = Math.min(...compared.map((l) => l.price));
  const cheapestPerM2 = Math.min(...compared.map(pricePerSquareMetre));
  const largest = Math.max(...compared.map((l) => l.area));

  const cell = (value, best = false) => `<td${best ? ' class="best"' : ""}>${value}</td>`;
  const row = (label, cells) => `<tr><td>${label}</td>${cells.join("")}</tr>`;
  const money = (value) => `${formatNumber(value)} ${currency()}`;

  const rows = [
    row(
      t("rowDistrict"),
      compared.map((l) => cell(districtName(l.district))),
    ),
    row(
      t("rowPrice"),
      compared.map((l) =>
        cell(money(l.price) + (l.deal === "rent" ? ` ${t("perMonth")}` : ""), l.price === cheapest),
      ),
    ),
    row(
      t("rowPricePerM2"),
      compared.map((l) => cell(money(pricePerSquareMetre(l)), pricePerSquareMetre(l) === cheapestPerM2)),
    ),
    row(
      t("rowArea"),
      compared.map((l) => cell(`${formatNumber(l.area)} m²`, l.area === largest)),
    ),
    row(
      t("rowRooms"),
      compared.map((l) => cell(l.rooms || "–")),
    ),
    row(
      t("rowYear"),
      compared.map((l) => cell(l.year || "–")),
    ),
    // A monthly instalment next to a rent price would be misleading, so the row appears only for sales.
    allForSale &&
      row(
        t("rowMonthly"),
        compared.map((l) => cell(money(monthlyPayment({ price: l.price })), l.price === cheapest)),
      ),
  ].filter(Boolean);

  const header = compared
    .map((l) => `<th>${photoHtml(l.photos[0], { small: true })}${escapeHtml(l.title)}</th>`)
    .join("");
  return `<table class="compare-table"><thead><tr><th></th>${header}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
}

export function openCompareDialog(compared) {
  $("compare-body").innerHTML =
    compared.length < 2 ? `<p>${t("compareNeedMore")}</p>` : compareTableHtml(compared);
  dialog.showModal();
}

export function initCompareDialog() {
  $("compare-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
