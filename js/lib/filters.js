const QUICK_BUDGET = { sale: 1_200_000, rent: 6_000 };

const sorters = {
  newest: (a, b) => a.daysListed - b.daysListed,
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
  pricePerM2: (a, b) => a.price / a.area - b.price / b.area,
};

export function matchesQuickFilter(listing, quick) {
  if (quick === "exclusive") return listing.exclusive;
  if (quick === "budget") return listing.price <= QUICK_BUDGET[listing.deal];
  if (quick === "family") return listing.rooms >= 3;
  return true;
}

export function filterListings(listings, state, criteria) {
  return listings
    .filter(
      (listing) =>
        listing.category === state.category &&
        listing.deal === state.deal &&
        (!state.district || listing.district === state.district) &&
        (!criteria.type || listing.type === criteria.type) &&
        listing.price <= criteria.maxPrice &&
        listing.area >= criteria.minArea &&
        listing.rooms >= criteria.minRooms &&
        matchesQuickFilter(listing, state.quick),
    )
    .sort(sorters[criteria.sort] ?? sorters.newest);
}

export function countByDistrict(listings) {
  return listings.reduce((counts, listing) => {
    counts[listing.district] = (counts[listing.district] ?? 0) + 1;
    return counts;
  }, {});
}
