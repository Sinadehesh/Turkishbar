// The menu on its own page (/menu/ and /en/menu/), made for phones: one
// column, large type, dark text on a light background (easy to read
// outdoors in the sun), allergens written as words, no JavaScript at all.
// It is also the page to put behind a QR code on the tables.

import { esc } from "./shell.mjs";
import { allergenName } from "./menu.mjs";

const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

/** 150 -> "€ 1,50" (it) or "€1.50" (en), as on the main page. */
function euro(cents, lang) {
  const s = (cents / 100).toFixed(2);
  return lang === "en" ? `€${s}` : `€ ${s.replace(".", ",")}`;
}
function priceText(price, lang) {
  if (!Array.isArray(price)) return euro(price, lang);
  const high = (price[1] / 100).toFixed(2);
  return `${euro(price[0], lang)} / ${lang === "en" ? high : high.replace(".", ",")}`;
}

const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const CSS = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:7.5rem}
body{margin:0;background:#f7f3eb;color:#1e1d1a;font:18px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:inherit}
:focus-visible{outline:3px solid #b83a29;outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;z-index:9;background:#fff;padding:10px 14px}
header{position:sticky;top:0;z-index:5;background:#161816;color:#f7f3eb}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:44rem;margin:0 auto;padding:10px 16px}
.brand{font:700 1.05rem/1.2 Georgia,"Times New Roman",serif;text-decoration:none;color:#ffc266}
.lang{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid rgba(247,243,235,.35);border-radius:999px;font-weight:700;font-size:.95rem;text-decoration:none}
nav{max-width:44rem;margin:0 auto;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}
nav::-webkit-scrollbar{display:none}
nav ul{display:flex;gap:8px;margin:0;padding:4px 16px 12px;list-style:none;width:max-content}
nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;background:#2b2e2b;color:#f7f3eb;font-weight:600;font-size:.95rem;text-decoration:none;white-space:nowrap}
main{max-width:44rem;margin:0 auto;padding:20px 16px 8px}
h1{font:700 2.1rem/1.15 Georgia,"Times New Roman",serif;margin:0}
.place{margin:6px 0 0;color:#57524a;font-size:1rem}
.intro{margin:14px 0 0;font-size:1rem}
section{margin-top:28px}
h2{font:700 1.5rem/1.2 Georgia,"Times New Roman",serif;margin:0 0 4px;padding-bottom:8px;border-bottom:3px solid #f2a93b}
ul.items{list-style:none;margin:0;padding:0}
.item{padding:14px 0;border-bottom:1px solid #ded6c6}
.row{display:flex;align-items:baseline;gap:12px}
.name{flex:1;min-width:0;font-weight:650;font-size:1.1rem}
.price{font-weight:800;font-size:1.1rem;white-space:nowrap;font-variant-numeric:tabular-nums}
.sub{margin:2px 0 0;color:#57524a;font-size:.95rem}
.out .name,.out .price{color:#8a8478}
.tag{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#1e1d1a;color:#fff;font-size:.8rem;font-weight:700;vertical-align:2px}
.note{margin:24px 0 0;padding:14px 16px;border-radius:14px;background:#efe8da;font-size:1rem}
.special{margin:14px 0 0;padding:12px 16px;border-radius:14px;background:#fff1d6;border:1px solid #f2a93b;font-size:1rem}
footer{max-width:44rem;margin:0 auto;padding:8px 16px 40px}
.hours{margin:20px 0 0;font-weight:600}
.actions{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0 0}
.actions a{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:14px;background:#161816;color:#f7f3eb;font-weight:700;font-size:1rem;text-decoration:none;text-align:center;padding:0 6px}
.actions a.main{background:#f2a93b;color:#161816}
.links{display:flex;flex-wrap:wrap;gap:8px 20px;margin:20px 0 0}
.links a{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
.legal{margin:16px 0 0;color:#57524a;font-size:.85rem}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`;

/**
 * ctx: { lang, t, to, cfg, menu, urls: { self, it, en, other, home, directions }, hoursSentence, special }
 *   t: the page's copy (content[lang]); to: the other language's copy.
 */
export function renderMenuPage(ctx) {
  const { lang, t, to, cfg, menu, urls, hoursSentence, special } = ctx;
  const mp = t.menuPage;
  const k = lang === "en" ? "en" : "it";
  const cats = menu.categories
    .map((c) => ({ name: c[k], id: slug(c[k]), items: c.items.filter((i) => i.allergens !== null) }))
    .filter((c) => c.items.length);

  const allergenLine = (i) => {
    if (i.allergens === "ask") return t.prices.ask;
    const ask = (i.askAbout || []).map((n) => t.prices.askAbout.replace("{a}", allergenName(n, lang)));
    const known = i.allergens.length ? `${mp.allergens}: ${i.allergens.map((n) => allergenName(n, lang).toLowerCase()).join(", ")}` : "";
    return [known, ...ask].filter(Boolean).join(". ");
  };
  const sayLine = (i) => (lang === "en" && i.it !== i.en && t.ui.menu.say ? t.ui.menu.say.replace("{it}", i.it) : "");

  const itemHtml = (i) => {
    const lines = [sayLine(i), allergenLine(i)].filter(Boolean);
    return `<li data-menu-item="true" class="item${i.soldOut ? " out" : ""}">
<div class="row"><span class="name">${esc(i[k])}${i.soldOut ? ` <span class="tag">${esc(t.ui.menu.soldOut)}</span>` : ""}</span><span class="price">${esc(priceText(i.price, lang))}</span></div>
${lines.map((l, n) => `<p class="sub"${n === 0 && sayLine(i) ? ' lang="it"' : ""}>${esc(l)}</p>`).join("\n")}
</li>`;
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": `${urls.self}#menu`,
    name: mp.h1,
    inLanguage: lang,
    url: urls.self,
    hasMenuSection: cats.map((c) => ({
      "@type": "MenuSection",
      name: c.name,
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
    provider: { "@type": "BarOrPub", "@id": `${cfg.siteUrl.replace(/\/+$/, "")}/#bar`, name: cfg.name },
  };

  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(mp.title)}</title>
<meta name="description" content="${esc(mp.description)}">
<link rel="canonical" href="${urls.self}">
<link rel="alternate" hreflang="it" href="${urls.it}">
<link rel="alternate" hreflang="en" href="${urls.en}">
<link rel="alternate" hreflang="x-default" href="${urls.it}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#161816">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(mp.title)}">
<meta property="og:description" content="${esc(mp.description)}">
<meta property="og:url" content="${urls.self}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:image" content="${urls.ogImage}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<style>${CSS.replace(/\n/g, "")}</style>
<script type="application/ld+json">${json(jsonLd)}</script>
</head>
<body id="top">
<a class="skip" href="#menu">${esc(t.skip)}</a>
<header>
<div class="bar"><a class="brand" href="${urls.home}">Turkish Bar</a><a class="lang" href="${urls.other}" hreflang="${to.htmlLang}" lang="${to.htmlLang}" title="${esc(t.langSwitch.title)}">${esc(t.langSwitch.label)}</a></div>
<nav aria-label="${esc(mp.jump)}"><ul>${cats.map((c) => `<li><a href="#${c.id}">${esc(c.name)}</a></li>`).join("")}</ul></nav>
</header>
<main id="menu" tabindex="-1">
<h1>${esc(mp.h1)}</h1>
<p class="place">${esc(mp.place)}</p>
<p class="intro">${esc(t.day.intro)}</p>
${special.map((s) => `<p class="special">${esc(s)}</p>`).join("\n")}
${cats
  .map(
    (c) => `<section aria-labelledby="${c.id}"><h2 id="${c.id}">${esc(c.name)}</h2>
<ul class="items">
${c.items.map(itemHtml).join("\n")}
</ul></section>`
  )
  .join("\n")}
<p class="note">${esc(mp.note)}</p>
</main>
<footer>
<p class="hours">${esc(hoursSentence)}</p>
<div class="actions"><a class="main" href="tel:${cfg.phoneHref}">${esc(mp.call)}</a><a href="https://wa.me/${cfg.whatsapp}">${esc(mp.whatsapp)}</a><a href="${esc(urls.directions)}">${esc(mp.directions)}</a></div>
<div class="links"><a href="#top">${esc(mp.top)}</a><a href="${urls.home}">${esc(mp.back)}</a></div>
<p class="legal">${esc(cfg.legalName)} · ${lang === "en" ? "VAT no." : "P.IVA"} ${esc(cfg.vatNumber)} · ${esc(cfg.address.street)}, ${esc(cfg.address.postalCode)} ${esc(cfg.address.city)}</p>
</footer>
</body>
</html>
`;
}
