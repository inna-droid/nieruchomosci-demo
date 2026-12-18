import { agents } from "./data/agents.js";
import { districts } from "./data/districts.js";
import { completedDeals, listings, typesByCategory } from "./data/listings.js";
import { getLanguage, setLanguage, t } from "./i18n/index.js";
import { countByDistrict, filterListings } from "./lib/filters.js";
import { initCompareDialog, openCompareDialog, renderCompareBar } from "./ui/compare.js";
import { listingCardHtml } from "./ui/listing-card.js";
import { initListingDialog, openListing } from "./ui/listing-dialog.js";
import { districtName, renderDistrictMap } from "./ui/map.js";
import { MAX_COMPARED, state } from "./state.js";

const $ = (id) => document.getElementById(id);
const byId = (id) => listings.find((listing) => listing.id === id);

function readCriteria() {
  return {
    type: $("filter-type").value,
    maxPrice: Number($("filter-price").value) || Infinity,
    minArea: Number($("filter-area").value) || 0,
    minRooms: state.category === "residential" ? Number($("filter-rooms").value) || 0 : 0,
    sort: $("results-sort").value,
  };
}

function fillFilterSelects() {
  const typeSelect = $("filter-type");
  const previousType = typeSelect.value;
  const types = typesByCategory[state.category];
  typeSelect.innerHTML =
    `<option value="">${t("anyType")}</option>` +
    types.map((type) => `<option value="${type}">${t("propertyTypes")[type]}</option>`).join("");
  if (types.includes(previousType)) typeSelect.value = previousType;

  $("filter-district").innerHTML =
    `<option value="">${t("allWarsaw")}</option>` +
    districts.map((district) => `<option value="${district.id}">${district.name}</option>`).join("");
  $("filter-district").value = state.district;

  $("filter-rooms-field").hidden = state.category !== "residential";
  $("filter-price").placeholder = getLanguage() === "pl" ? "bez limitu" : "—";
}

function selectDistrict(id) {
  state.district = id;
  $("filter-district").value = id;
  render();
}

function renderQuickFilters() {
  $("quick-budget").textContent = state.deal === "rent" ? t("quickBudgetRent") : t("quickBudgetSale");
  $("quick-family").hidden = state.category !== "residential";
  $("quick-filters")
    .querySelectorAll("button")
    .forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.quick === state.quick)));
}

function renderDistrictList(counts) {
  const list = $("district-list");
  const withListings = districts.filter((district) => counts[district.id]);
  list.innerHTML =
    `<button type="button" data-district="" aria-pressed="${!state.district}">${t("allWarsaw")}</button>` +
    withListings
      .map(
        (d) =>
          `<button type="button" data-district="${d.id}" aria-pressed="${state.district === d.id}">${d.name}<b>${counts[d.id]}</b></button>`,
      )
      .join("");
  list
    .querySelectorAll("button")
    .forEach((button) => button.addEventListener("click", () => selectDistrict(button.dataset.district)));
}

function renderResults(results) {
  const heading = state.deal === "sale" ? t("titleForSale") : t("titleForRent");
  const scope = [
    state.quick === "exclusive" && t("exclusiveTitle"),
    state.district ? districtName(state.district) : t("allWarsaw"),
  ]
    .filter(Boolean)
    .join(", ");
  $("results-title").textContent = `${heading}: ${scope} (${results.length})`;
  $("show-results").textContent = `${t("showListings")} (${results.length})`;

  const grid = $("results-grid");
  if (!results.length) {
    grid.innerHTML = `<div class="empty"><p><b>${t("noResults")}</b> ${t("noResultsHint")}</p><button class="btn ghost" type="button" data-reset>${t("clearFilters")}</button></div>`;
    grid.querySelector("[data-reset]").addEventListener("click", resetFilters);
    return;
  }
  grid.innerHTML = results
    .map((listing) => listingCardHtml(listing, { isCompared: state.compared.includes(listing.id) }))
    .join("");
  grid
    .querySelectorAll("[data-listing]")
    .forEach((button) =>
      button.addEventListener("click", () => openListing(byId(Number(button.dataset.listing)))),
    );
  grid
    .querySelectorAll("[data-compare]")
    .forEach((button) =>
      button.addEventListener("click", () => toggleCompared(Number(button.dataset.compare))),
    );
}

function renderCompletedDeals() {
  $("completed-list").innerHTML = completedDeals
    .map(
      (deal) =>
        `<div><b>${t("soldLabel")} · ${deal.daysToSell} ${t("daysLabel")}</b><span>${t("propertyTypes")[deal.type]}, ${deal.area} m², ${districtName(deal.district)}</span></div>`,
    )
    .join("");
}

function renderTeam() {
  $("team-list").innerHTML = agents
    .map((agent) => {
      const initials = agent.name
        .split(" ")
        .map((part) => part[0])
        .join("");
      return `<div class="agent"><div class="avatar">${initials}</div><div><b>${agent.name}</b><span>${agent.areas}</span><br><a href="tel:+48${agent.phone.replace(/ /g, "")}">${agent.phone}</a></div></div>`;
    })
    .join("");
}

let compareLimitReached = false;

function toggleCompared(id) {
  const index = state.compared.indexOf(id);
  compareLimitReached = false;
  if (index >= 0) state.compared.splice(index, 1);
  else if (state.compared.length < MAX_COMPARED) state.compared.push(id);
  else compareLimitReached = true;
  render();
}

function render() {
  const pool = listings.filter(
    (listing) => listing.category === state.category && listing.deal === state.deal,
  );
  const counts = countByDistrict(pool);
  const results = filterListings(listings, state, readCriteria());

  renderDistrictMap($("district-map"), { counts, selected: state.district, onSelect: selectDistrict });
  renderDistrictList(counts);
  renderQuickFilters();
  renderResults(results);
  renderCompletedDeals();
  renderCompareBar(state.compared.map(byId), { onRemove: toggleCompared, limitReached: compareLimitReached });
}

function resetFilters() {
  ["filter-type", "filter-price", "filter-area", "filter-rooms"].forEach((id) => ($(id).value = ""));
  state.district = "";
  state.quick = "all";
  fillFilterSelects();
  render();
}

function setCategory(category, quick = "all") {
  state.category = category;
  state.quick = quick;
  document
    .querySelectorAll("[data-category]")
    .forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.category === category)));
  fillFilterSelects();
  render();
}

function switchLanguage(lang) {
  setLanguage(lang);
  document
    .querySelectorAll("[data-lang]")
    .forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === lang)));
  fillFilterSelects();
  renderTeam();
  render();
}

// Forms in the demo only confirm locally; a real site would post them to the agency's CRM or mailbox.
function confirmOnSubmit(formId, thanksId) {
  $(formId).addEventListener("submit", (event) => {
    event.preventDefault();
    $(thanksId).hidden = false;
  });
}

function bindEvents() {
  document
    .querySelectorAll("[data-lang]")
    .forEach((button) => button.addEventListener("click", () => switchLanguage(button.dataset.lang)));
  document
    .querySelectorAll("[data-category]")
    .forEach((tab) => tab.addEventListener("click", () => setCategory(tab.dataset.category)));
  document.querySelectorAll("[data-deal]").forEach((button) =>
    button.addEventListener("click", () => {
      state.deal = button.dataset.deal;
      document
        .querySelectorAll("[data-deal]")
        .forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      render();
    }),
  );
  $("quick-filters")
    .querySelectorAll("button")
    .forEach((button) =>
      button.addEventListener("click", () => {
        state.quick = button.dataset.quick;
        render();
      }),
    );

  $("filter-district").addEventListener("change", (event) => selectDistrict(event.target.value));
  ["filter-type", "filter-price", "filter-area", "filter-rooms", "results-sort"].forEach((id) =>
    $(id).addEventListener("input", render),
  );
  $("filter-reset").addEventListener("click", resetFilters);
  $("show-results")
    .closest("form")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      $("oferty").scrollIntoView();
    });

  $("entry-exclusive").addEventListener("click", () => setCategory("residential", "exclusive"));
  $("entry-commercial").addEventListener("click", () => setCategory("commercial"));
  $("nav-commercial").addEventListener("click", () => setCategory("commercial"));

  $("compare-open").addEventListener("click", () => openCompareDialog(state.compared.map(byId)));
  $("compare-clear").addEventListener("click", () => {
    state.compared = [];
    compareLimitReached = false;
    render();
  });

  confirmOnSubmit("viewing-form", "viewing-thanks");
  confirmOnSubmit("valuation-form", "valuation-thanks");
  confirmOnSubmit("newsletter-form", "newsletter-thanks");
}

initListingDialog();
initCompareDialog();
bindEvents();
switchLanguage("pl");
