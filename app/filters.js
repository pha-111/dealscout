// filters.js — pure deal filtering and sorting for DealScout.
// No DOM here: given the deal list and a state object, return the deals
// a shopper should see, in the order they should see them.

import { discountOf } from "./data.js";

export const SORTS = {
  discount: "Biggest discount",
  priceAsc: "Lowest price",
  priceDesc: "Highest price",
  savings: "Biggest saving ($)",
  verdict: "Best verdict first",
};

// Verdict strength, strongest first, for the "best verdict" sort.
const VERDICT_RANK = { "NEW LOW": 0, "STRONG DEAL": 1, "DECENT": 2, "ROUTINE": 3, "INFLATED": 4 };

export function emptyState() {
  return {
    query: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    verdict: "All",
    sort: "discount",
  };
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  return deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (discountOf(d) < state.minDiscount) return false;
    if (q && !(d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q) || d.store.toLowerCase().includes(q))) return false;
    return true;
  });
}

export function applySort(deals, sortKey) {
  const list = deals.slice();
  switch (sortKey) {
    case "priceAsc":
      return list.sort((a, b) => a.sale - b.sale);
    case "priceDesc":
      return list.sort((a, b) => b.sale - a.sale);
    case "savings":
      return list.sort((a, b) => (b.usual - b.sale) - (a.usual - a.sale));
    case "verdict":
      return list.sort((a, b) => (VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict]) || (discountOf(b) - discountOf(a)));
    case "discount":
    default:
      return list.sort((a, b) => discountOf(b) - discountOf(a));
  }
}

export function visibleDeals(deals, state) {
  return applySort(applyFilters(deals, state), state.sort);
}

export function totalSavings(deals) {
  return deals.reduce((sum, d) => sum + (d.usual - d.sale), 0);
}

export function bestDiscount(deals) {
  return deals.reduce((best, d) => Math.max(best, discountOf(d)), 0);
}
