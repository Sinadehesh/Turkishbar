// The price list with allergens, read from menu.json.
// menu.json is a copy of clients/turkishbar/menu.seed.json in the venue-kit
// repo: prices from the bar's chalkboards, allergens confirmed item by item by
// the owner (Dec 12, 2026). Change both files together.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const menu = JSON.parse(readFileSync(join(root, "menu.json"), "utf8"));

// EU Regulation 1169/2011, Annex II, in its official order.
export const ALLERGENS = [
  ["Cereali contenenti glutine", "Cereals containing gluten"],
  ["Crostacei", "Crustaceans"],
  ["Uova", "Eggs"],
  ["Pesce", "Fish"],
  ["Arachidi", "Peanuts"],
  ["Soia", "Soya"],
  ["Latte", "Milk"],
  ["Frutta a guscio", "Tree nuts"],
  ["Sedano", "Celery"],
  ["Senape", "Mustard"],
  ["Semi di sesamo", "Sesame seeds"],
  ["Anidride solforosa e solfiti", "Sulphur dioxide and sulphites"],
  ["Lupini", "Lupin"],
  ["Molluschi", "Molluscs"],
];
export const allergenName = (n, lang) => ALLERGENS[n - 1][lang === "en" ? 1 : 0];

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** 150 -> "1,50" (it) or "1.50" (en). */
const amount = (cents, lang) => {
  const s = (cents / 100).toFixed(2);
  return lang === "en" ? s : s.replace(".", ",");
};
/** 150 -> "€ 1,50"; [120, 170] -> "€ 1,20 / 1,70" (two prices on the board). */
export function priceText(price, lang) {
  const [low, high] = Array.isArray(price) ? price : [price];
  const first = lang === "en" ? `€${amount(low, "en")}` : `€ ${amount(low, "it")}`;
  return high ? `${first} / ${amount(high, lang)}` : first;
}

/** The price list block that sits under the menu cards. */
export function renderPriceList(t, lang) {
  const k = lang === "en" ? "en" : "it";
  const allergenText = (a) => {
    if (a === "ask") return `<span class="pl-ask">${esc(t.prices.ask)}</span>`;
    if (!a.length) return "";
    return `<span class="pl-all"><span class="sr-only">${esc(t.prices.allergensLabel)}: </span>${a
      .map((n) => `<abbr title="${esc(allergenName(n, lang))}">${n}</abbr>`)
      .join("")}<span class="sr-only"> (${esc(a.map((n) => allergenName(n, lang)).join(", "))})</span></span>`;
  };
  const sections = menu.categories
    .map(
      (c) => `<div class="pl-cat"><h4>${esc(c[k])}</h4><ul>${c.items
        .map(
          (i) =>
            `<li><span class="pl-name">${esc(i[k])}${allergenText(i.allergens)}</span><span class="pl-price">${priceText(i.price, lang)}</span></li>`
        )
        .join("")}</ul></div>`
    )
    .join("");
  const legend = ALLERGENS.map((_, i) => `<span><b>${i + 1}</b> ${esc(allergenName(i + 1, lang))}</span>`).join(" ");
  return `<div class="price-list" id="${esc(t.prices.id)}">
<h3>${esc(t.prices.title)}</h3>
<div class="pl-grid">${sections}</div>
<p class="pl-legend"><strong>${esc(t.prices.legendTitle)}</strong> ${legend}</p>
<p class="pl-note">${esc(t.prices.note)}</p>
</div>`;
}

/** schema.org Menu for the JSON-LD graph. */
export function menuJsonLd(lang, url) {
  const k = lang === "en" ? "en" : "it";
  return {
    "@type": "Menu",
    "@id": `${url}#listino`,
    name: lang === "en" ? "Price list" : "Listino prezzi",
    inLanguage: lang,
    hasMenuSection: menu.categories.map((c) => ({
      "@type": "MenuSection",
      name: c[k],
      hasMenuItem: c.items.map((i) => {
        const [low, high] = Array.isArray(i.price) ? i.price : [i.price];
        return {
          "@type": "MenuItem",
          name: i[k],
          offers: high
            ? { "@type": "AggregateOffer", lowPrice: (low / 100).toFixed(2), highPrice: (high / 100).toFixed(2), priceCurrency: "EUR" }
            : { "@type": "Offer", price: (low / 100).toFixed(2), priceCurrency: "EUR" },
        };
      }),
    })),
  };
}
