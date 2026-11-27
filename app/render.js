// render.js — turns deal data into DOM for DealScout.
// Every string the page shows comes from data.js or from the filter state;
// nothing is fetched from the network.

import { discountOf, money, CHECKED_LABEL } from "./data.js";

const VERDICT_CLASS = {
  "NEW LOW": "v-new",
  "STRONG DEAL": "v-strong",
  "DECENT": "v-decent",
  "ROUTINE": "v-routine",
  "INFLATED": "v-inflated",
};

const VERDICT_BLURB = {
  "NEW LOW": "Lowest price tracked",
  "STRONG DEAL": "A real cut, 30%+ off",
  "DECENT": "Genuine but modest cut",
  "ROUTINE": "Small cut, rarely drops",
  "INFLATED": "List price overstated",
};

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

export function renderStats(container, deals, shownCount) {
  container.innerHTML = "";
  const total = deals.reduce((s, d) => s + (d.usual - d.sale), 0);
  const best = deals.reduce((m, d) => Math.max(m, discountOf(d)), 0);
  const newLows = deals.filter((d) => d.verdict === "NEW LOW").length;
  const stats = [
    [String(deals.length), "deals tracked"],
    [money(Math.round(total)), "total savings if you bought them all"],
    [best + "%", "biggest discount"],
    [String(newLows), "new all-time lows"],
  ];
  for (const [num, label] of stats) {
    const box = el("div", "stat");
    box.append(el("strong", null, num), el("span", null, label));
    container.appendChild(box);
  }
  const note = el("p", "showing", `Showing ${shownCount} of ${deals.length} deals · ${CHECKED_LABEL}`);
  container.appendChild(note);
}

export function renderDeals(container, deals) {
  container.innerHTML = "";
  if (deals.length === 0) {
    const empty = el("div", "empty");
    empty.append(
      el("h2", null, "No deals match those filters."),
      el("p", null, "Try a different search word, a lower minimum discount, or clear the category and store filters."),
    );
    container.appendChild(empty);
    return;
  }
  for (const deal of deals) {
    const card = el("article", "deal-card");
    card.dataset.id = deal.id;

    const top = el("div", "deal-top");
    top.append(el("span", "store-badge", deal.store), el("span", "cat-badge", deal.category));
    card.appendChild(top);

    card.appendChild(el("h2", "deal-name", deal.name));

    const prices = el("div", "deal-prices");
    prices.append(el("span", "sale-price", money(deal.sale)));
    prices.append(el("span", "usual-price", money(deal.usual)));
    prices.append(el("span", "discount-badge", "−" + discountOf(deal) + "%"));
    card.appendChild(prices);

    const save = el("p", "save-line", `You save ${money(Math.round((deal.usual - deal.sale) * 100) / 100)}`);
    card.appendChild(save);

    const verdict = el("div", "verdict " + VERDICT_CLASS[deal.verdict]);
    verdict.append(el("strong", null, deal.verdict), el("span", null, " — " + VERDICT_BLURB[deal.verdict]));
    card.appendChild(verdict);

    card.appendChild(el("p", "evidence", deal.evidence));

    const meta = el("p", "deal-meta");
    meta.append(
      el("span", null, "Checked 27 Nov 2026 (UTC)"),
      el("span", "dot", " · "),
      el("span", null, "Source: " + deal.source + ", " + deal.sourceDate),
    );
    card.appendChild(meta);

    const link = el("a", "deal-link", "View deal at " + deal.store + " ↗");
    link.href = deal.url;
    link.target = "_blank";
    link.rel = "noopener";
    card.appendChild(link);

    container.appendChild(card);
  }
}

export function renderChips(container, items, active, onPick, label) {
  container.innerHTML = "";
  container.setAttribute("aria-label", label);
  for (const item of items) {
    const chip = el("button", "chip" + (item === active ? " active" : ""), item);
    chip.type = "button";
    chip.setAttribute("aria-pressed", item === active ? "true" : "false");
    chip.addEventListener("click", () => onPick(item));
    container.appendChild(chip);
  }
}

export function fillSelect(select, items, active) {
  select.innerHTML = "";
  for (const item of items) {
    const opt = document.createElement("option");
    opt.value = item;
    opt.textContent = item;
    if (item === active) opt.selected = true;
    select.appendChild(opt);
  }
}
