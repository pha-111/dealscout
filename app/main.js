// main.js — wires DealScout together: reads the filter controls, keeps the
// URL in sync so a filtered view can be shared, and re-renders on change.
// Filter state can also arrive in the URL (?q=&cat=&store=&min=&verdict=&sort=).

import { DEALS, CATEGORIES, STORES, VERDICTS, CHECKED_LABEL } from "./data.js";
import { SORTS, emptyState, visibleDeals } from "./filters.js";
import { renderStats, renderDeals, renderChips, fillSelect } from "./render.js";

const state = emptyState();

const grid = document.getElementById("deal-grid");
const stats = document.getElementById("stats");
const count = document.getElementById("result-count");
const searchBox = document.getElementById("search");
const catChips = document.getElementById("category-chips");
const storeSelect = document.getElementById("store-filter");
const minSelect = document.getElementById("discount-filter");
const verdictSelect = document.getElementById("verdict-filter");
const sortSelect = document.getElementById("sort-select");
const clearBtn = document.getElementById("clear-filters");

const MIN_OPTIONS = [
  { value: 0, label: "Any discount" },
  { value: 20, label: "20% off or more" },
  { value: 30, label: "30% off or more" },
  { value: 40, label: "40% off or more" },
  { value: 50, label: "50% off or more" },
];

function readUrlState() {
  const params = new URLSearchParams(location.search);
  const q = params.get("q");
  if (q) state.query = q;
  const cat = params.get("cat");
  if (cat && CATEGORIES.includes(cat)) state.category = cat;
  const store = params.get("store");
  if (store && STORES.includes(store)) state.store = store;
  const min = Number(params.get("min"));
  if (Number.isFinite(min) && min > 0) state.minDiscount = min;
  const verdict = params.get("verdict");
  if (verdict && VERDICTS.includes(verdict)) state.verdict = verdict;
  const sort = params.get("sort");
  if (sort && SORTS[sort]) state.sort = sort;
}

function writeUrlState() {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount > 0) params.set("min", String(state.minDiscount));
  if (state.verdict !== "All") params.set("verdict", state.verdict);
  if (state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", query ? "?" + query : location.pathname);
}

function render() {
  const shown = visibleDeals(DEALS, state);
  renderStats(stats, DEALS, shown.length);
  renderDeals(grid, shown);
  count.textContent = shown.length === DEALS.length
    ? `All ${DEALS.length} deals`
    : `${shown.length} of ${DEALS.length} deals`;
  renderChips(catChips, CATEGORIES, state.category, (c) => { state.category = c; syncControls(); render(); writeUrlState(); }, "Filter by category");
}

function syncControls() {
  searchBox.value = state.query;
  storeSelect.value = state.store;
  minSelect.value = String(state.minDiscount);
  verdictSelect.value = state.verdict;
  sortSelect.value = state.sort;
}

function initControls() {
  fillSelect(storeSelect, STORES, state.store);
  minSelect.innerHTML = "";
  for (const opt of MIN_OPTIONS) {
    const o = document.createElement("option");
    o.value = String(opt.value);
    o.textContent = opt.label;
    if (opt.value === state.minDiscount) o.selected = true;
    minSelect.appendChild(o);
  }
  fillSelect(verdictSelect, VERDICTS, state.verdict);
  sortSelect.innerHTML = "";
  for (const [key, label] of Object.entries(SORTS)) {
    const o = document.createElement("option");
    o.value = key;
    o.textContent = label;
    if (key === state.sort) o.selected = true;
    sortSelect.appendChild(o);
  }

  searchBox.addEventListener("input", () => { state.query = searchBox.value; render(); writeUrlState(); });
  storeSelect.addEventListener("change", () => { state.store = storeSelect.value; render(); writeUrlState(); });
  minSelect.addEventListener("change", () => { state.minDiscount = Number(minSelect.value); render(); writeUrlState(); });
  verdictSelect.addEventListener("change", () => { state.verdict = verdictSelect.value; render(); writeUrlState(); });
  sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; render(); writeUrlState(); });
  clearBtn.addEventListener("click", () => {
    Object.assign(state, emptyState());
    syncControls();
    render();
    writeUrlState();
  });
}

readUrlState();
initControls();
syncControls();
render();
document.getElementById("checked-line").textContent = CHECKED_LABEL + " · Prices move fast — confirm at checkout.";
