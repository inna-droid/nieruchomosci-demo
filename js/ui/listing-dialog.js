import { agents } from "../data/agents.js";
import { t } from "../i18n/index.js";
import { currency, formatNumber, priceHtml } from "../lib/format.js";
import { mortgageSummary } from "../lib/mortgage.js";
import { districtName, renderDistrictMap } from "./map.js";
import { photoHtml } from "./photo.js";

const $ = (id) => document.getElementById(id);
const dialog = $("listing-dialog");

const listingNumber = (listing) => `WN-${String(listing.id).padStart(4, "0")}`;

function showPhoto(listing, index) {
  $("listing-photo").innerHTML = photoHtml(listing.photos[index], { alt: listing.title });
  $("listing-thumbs")
    .querySelectorAll("button")
    .forEach((button, i) => button.setAttribute("aria-current", String(i === index)));
}

export function updateMortgage() {
  const price = Math.max(0, Number($("mortgage-price").value) || 0);
  const downPaymentPercent = Math.min(90, Math.max(0, Number($("mortgage-down").value) || 0));
  const years = Math.min(35, Math.max(1, Number($("mortgage-years").value) || 25));
  const ratePercent = Math.max(0, Number($("mortgage-rate").value) || 0);

  const { loan, payment, totalInterest } = mortgageSummary({ price, downPaymentPercent, years, ratePercent });
  $("mortgage-result").textContent = `${formatNumber(payment)} ${currency()} ${t("perMonth")}`;
  $("mortgage-details").textContent =
    `${t("mortgageLoan")}: ${formatNumber(loan)} ${currency()} · ${t("mortgageInterest")} ${formatNumber(totalInterest)} ${currency()}`;
}

export function openListing(listing) {
  const agent = agents[listing.agentId];
  const params = t("params");

  $("listing-thumbs").innerHTML = listing.photos
    .map(
      (id, i) =>
        `<button type="button" aria-label="${i + 1} / ${listing.photos.length}">${photoHtml(id, { small: true })}</button>`,
    )
    .join("");
  $("listing-thumbs")
    .querySelectorAll("button")
    .forEach((button, i) => button.addEventListener("click", () => showPhoto(listing, i)));
  showPhoto(listing, 0);

  $("listing-location").textContent =
    `${t("propertyTypes")[listing.type]} · ${districtName(listing.district)}, ${listing.street}`;
  $("listing-title").textContent = listing.title;
  $("listing-price").innerHTML = priceHtml(listing);
  $("listing-params").innerHTML = [
    [params.area, `${formatNumber(listing.area)} m²`],
    listing.rooms && [params.rooms, listing.rooms],
    [params.floor, listing.floor],
    listing.year && [params.year, listing.year],
    [params.deal, listing.deal === "sale" ? t("dealBuy") : t("dealRent")],
    [params.number, listingNumber(listing)],
  ]
    .filter(Boolean)
    .map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`)
    .join("");
  $("listing-description").textContent = listing.description;
  renderDistrictMap($("listing-map"), { selected: listing.district });

  $("listing-agent").textContent = `${t("agentLabel")}: ${agent.name}, tel. ${agent.phone}`;
  $("viewing-message").value = `${t("enquiryText")} ${listingNumber(listing)}.`;
  $("viewing-thanks").hidden = true;

  // Mortgage maths only makes sense for purchases.
  $("mortgage").hidden = listing.deal !== "sale";
  $("mortgage-price").value = listing.price;
  updateMortgage();

  dialog.showModal();
}

export function initListingDialog() {
  $("listing-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  ["mortgage-price", "mortgage-down", "mortgage-years", "mortgage-rate"].forEach((id) =>
    $(id).addEventListener("input", updateMortgage),
  );
}
