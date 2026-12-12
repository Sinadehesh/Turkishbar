// Builds the site into public/. No dependencies: run `node build.mjs`.
// Edit copy in src/content.mjs and facts (hours, phone, photos) in site.config.json.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { content } from "./src/content.mjs";
import { renderPage, render404 } from "./src/page.mjs";
import { faviconSvg } from "./src/art.mjs";
import { menuJsonLd } from "./src/menu.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "public");
const cfg = JSON.parse(readFileSync(join(root, "site.config.json"), "utf8"));
const site = cfg.siteUrl.replace(/\/+$/, "");

const css = readFileSync(join(root, "src/styles.css"), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
const js = readFileSync(join(root, "src/main.js"), "utf8");

// ---------- Hours ----------
const CODES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const SCHEMA_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const toMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const week = CODES.map(() => []);
for (const block of cfg.hours) {
  const o = toMin(block.opens);
  let c = toMin(block.closes);
  if (c <= o) c += 1440;
  for (const d of block.days) {
    const i = CODES.indexOf(d);
    if (i < 0) throw new Error(`Unknown day code "${d}" in site.config.json (use ${CODES.join(", ")})`);
    week[i].push([o, c]);
  }
}
week.forEach((slots) => slots.sort((a, b) => a[0] - b[0]));

function fmt(min, lang) {
  min %= 1440;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (lang === "en") {
    const hh = h % 12 === 0 ? 12 : h % 12;
    return `${hh}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`;
  }
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] == null ? `{${k}}` : vars[k]));

function hoursFor(lang) {
  const t = content[lang];
  const key = (slots) => slots.map((s) => s.join("-")).join(",");
  const rowText = (slots) =>
    slots.length
      ? slots
          .map(([o, c]) => (lang === "en" ? `${fmt(o, lang)} to ${fmt(c, lang)}` : `${fmt(o, lang)} - ${fmt(c, lang)}`))
          .join(", ")
      : t.visit.closed;
  const rows = week.map((slots, i) => ({ day: t.days[i], text: rowText(slots) }));
  const allSame = week.every((s) => key(s) === key(week[0])) && week[0].length === 1;
  let sentence;
  let short;
  if (allSame) {
    const [o, c] = week[0][0];
    sentence = fill(t.hoursText.everyDay, { opens: fmt(o, lang), closes: fmt(c, lang) });
    short = fill(t.hoursText.everyDayShort, { opens: fmt(o, lang), closes: fmt(c, lang) });
  } else {
    const groups = new Map();
    week.forEach((slots, i) => {
      if (!slots.length) return;
      const k = key(slots);
      if (!groups.has(k)) groups.set(k, { slots, days: [] });
      groups.get(k).days.push(t.days[i]);
    });
    const parts = [...groups.values()].map((g) =>
      fill(t.hoursText.list, {
        days: g.days.join(", "),
        opens: fmt(g.slots[0][0], lang),
        closes: fmt(g.slots[g.slots.length - 1][1], lang),
      })
    );
    const closed = week.map((s, i) => (s.length ? null : t.days[i])).filter(Boolean);
    if (closed.length) parts.push(fill(t.hoursText.closedDays, { days: closed.join(", ") }));
    sentence = parts.join(" ");
    short = rows.map((r) => `${r.day.slice(0, 3)} ${r.text}`).join(" · ");
  }
  return { week, rows, sentence, short, everyDay: week.every((s) => s.length > 0) };
}

const openingHoursSpecification = (() => {
  const groups = new Map();
  week.forEach((slots, i) =>
    slots.forEach(([o, c]) => {
      const k = `${o}-${c}`;
      if (!groups.has(k)) groups.set(k, { o, c, days: [] });
      groups.get(k).days.push(`https://schema.org/${SCHEMA_DAYS[i]}`);
    })
  );
  return [...groups.values()].map((g) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: g.days,
    opens: fmt(g.o, "it"),
    closes: fmt(g.c, "it"),
  }));
})();

// ---------- Photos: only the ones that exist in public/foto ----------
function imageSize(buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
    }
  }
  return null;
}

const warnings = [];
const present = cfg.photos
  .filter((p) => existsSync(join(out, "foto", p.file)))
  .map((p) => {
    const file = join(out, "foto", p.file);
    const bytes = statSync(file).size;
    if (bytes > 450 * 1024) warnings.push(`foto/${p.file} is ${Math.round(bytes / 1024)} KB: shrink it to under 450 KB so the page stays fast.`);
    const base = p.file.replace(/\.[a-z]+$/i, "");
    const avif = readdirSync(join(out, "foto"))
      .map((f) => f.match(new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-(\\d+)\\.avif$`)))
      .filter(Boolean)
      .map((m) => ({ file: m[0], w: Number(m[1]) }))
      .sort((a, b) => a.w - b.w);
    return { ...p, size: imageSize(readFileSync(file)), avif };
  });
const byName = (name) => present.find((p) => p.file === name) || null;
// dayPhotos: one entry per menu card (morning, afternoon, evening); null keeps the drawing.
const dayFiles = cfg.dayPhotos || [];
const photos = {
  hero: byName(cfg.heroPhoto),
  about: byName(cfg.aboutPhoto),
  day: dayFiles.map((name) => (name ? byName(name) : null)),
  // Every other photo goes to the gallery, so no photo appears twice.
  gallery: present.filter((p) => p.file !== cfg.heroPhoto && p.file !== cfg.aboutPhoto && !dayFiles.includes(p.file)),
};

// ---------- Pages ----------
const urls = {
  it: `${site}/`,
  en: `${site}/en/`,
  maps: cfg.googleMapsUrl,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `Turkish Bar, ${cfg.address.street}, ${cfg.address.postalCode} ${cfg.address.city}`
  )}`,
  apple: `https://maps.apple.com/?q=${encodeURIComponent(cfg.name)}&address=${encodeURIComponent(
    `${cfg.address.street}, ${cfg.address.postalCode} ${cfg.address.city}`
  )}&ll=${cfg.geo.lat},${cfg.geo.lng}`,
  embed: `https://www.google.com/maps?q=${encodeURIComponent(
    `Turkish Bar, ${cfg.address.street}, ${cfg.address.postalCode} ${cfg.address.city}`
  )}&z=17&output=embed`,
  ogImage: `${site}/og-image.jpg`,
};

// ---------- Reviews: excerpts in the page's language, or the original with a label ----------
const rv = cfg.reviews || null;
function reviewVars(lang) {
  if (!rv) return {};
  const asOf = new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", { month: "long", year: "numeric", timeZone: "Europe/Rome" }).format(
    new Date(`${rv.asOf}T12:00:00Z`)
  );
  return {
    rating: rv.rating.toLocaleString(lang === "it" ? "it-IT" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    reviewCount: String(rv.count),
    reviewsAsOf: asOf,
  };
}
function reviewsFor(lang) {
  if (!rv) return null;
  const items = rv.items
    .map((r) => {
      if (r.lang === lang && r.text) return { name: r.name, text: r.text, lang: r.lang, label: "" };
      if (lang === "en" && r.en) return { name: r.name, text: r.en, lang: "en", label: "translated" };
      if (lang === "it" && r.lang === "en" && r.text) return { name: r.name, text: r.text, lang: "en", label: "original" };
      return null;
    })
    .filter(Boolean);
  return items.length ? { items, url: cfg.googleMapsUrl } : null;
}

const year = new Date().getFullYear();
const sameAs = [cfg.googleMapsUrl, cfg.social.instagram, cfg.social.facebook].filter(Boolean);

for (const lang of ["it", "en"]) {
  const other = lang === "it" ? "en" : "it";
  const t = content[lang];
  const hours = hoursFor(lang);
  const f = (s) =>
    fill(s, {
      host: cfg.hostName,
      phone: cfg.phoneDisplay,
      phoneIntl: cfg.phoneIntl,
      hoursSentence: hours.sentence,
      everyDay: hours.everyDay ? t.meta.everyDay : "",
      ...reviewVars(lang),
    });
  const self = urls[lang];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BarOrPub",
        "@id": `${site}/#bar`,
        name: cfg.name,
        alternateName: [`${cfg.name} ${cfg.address.city}`, `${cfg.name} ${cfg.address.cityEn}`],
        description: f(t.meta.description),
        url: self,
        telephone: cfg.phoneIntl,
        image: [urls.ogImage, ...present.map((p) => `${site}/foto/${p.file}`)].filter((v, i, a) => a.indexOf(v) === i),
        logo: `${site}/apple-touch-icon.png`,
        priceRange: "€",
        currenciesAccepted: "EUR",
        paymentAccepted: "Cash, Credit Card, Debit Card, Contactless",
        servesCuisine: lang === "it" ? ["Caffetteria", "Tè turco", "Aperitivo"] : ["Coffee", "Turkish tea", "Aperitivo"],
        address: {
          "@type": "PostalAddress",
          streetAddress: cfg.address.street,
          postalCode: cfg.address.postalCode,
          addressLocality: cfg.address.city,
          addressRegion: cfg.address.region,
          addressCountry: cfg.address.country,
        },
        geo: { "@type": "GeoCoordinates", latitude: cfg.geo.lat, longitude: cfg.geo.lng },
        hasMap: cfg.googleMapsUrl,
        ...(cfg.legalName ? { legalName: cfg.legalName } : {}),
        ...(cfg.vatNumber ? { vatID: `${cfg.address.country}${cfg.vatNumber}` } : {}),
        openingHoursSpecification,
        hasMenu: menuJsonLd(lang, self),
        amenityFeature: [
          ["Outdoor seating", true],
          ["Free parking nearby", true],
          ["Takeaway", true],
          ["Wi-Fi", true],
          ["Power sockets for laptops", true],
        ].map(([name, value]) => ({ "@type": "LocationFeatureSpecification", name, value })),
        sameAs,
      },
      {
        "@type": "WebPage",
        "@id": `${self}#page`,
        url: self,
        name: t.meta.title,
        inLanguage: t.htmlLang,
        isPartOf: { "@type": "WebSite", "@id": `${site}/#site`, url: `${site}/`, name: `${cfg.name} ${cfg.address.city}` },
        about: { "@id": `${site}/#bar` },
      },
    ],
  };

  const html = renderPage({
    lang,
    other,
    t,
    to: content[other],
    cfg,
    f,
    css,
    js,
    urls: { ...urls, self },
    hours,
    photos,
    jsonLd,
    year,
    reviews: reviewsFor(lang),
  });
  const dir = lang === "it" ? out : join(out, "en");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

writeFileSync(join(out, "404.html"), render404({ t: content, css, cfg }));
writeFileSync(join(out, "favicon.svg"), faviconSvg());

const today = new Date().toISOString().slice(0, 10);
const alt = `<xhtml:link rel="alternate" hreflang="it" href="${urls.it}"/><xhtml:link rel="alternate" hreflang="en" href="${urls.en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${urls.it}"/>`;
writeFileSync(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${urls.it}</loc><lastmod>${today}</lastmod>${alt}</url>
<url><loc>${urls.en}</loc><lastmod>${today}</lastmod>${alt}</url>
</urlset>
`
);
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);

// ---------- llms.txt: a plain fact sheet that AI assistants can read ----------
{
  const strip = (x) => x.replace(/\s+/g, " ").trim();
  const sec = (lang) => {
    const t = content[lang];
    const hours = hoursFor(lang);
    const f = (x) =>
      fill(x, {
        host: cfg.hostName,
        phone: cfg.phoneDisplay,
        phoneIntl: cfg.phoneIntl,
        hoursSentence: hours.sentence,
        everyDay: hours.everyDay ? t.meta.everyDay : "",
        ...reviewVars(lang),
      });
    const r = reviewsFor(lang);
    return [
      `## ${lang === "it" ? "Italiano" : "English"}: ${urls[lang]}`,
      "",
      strip(f(t.meta.description)),
      "",
      ...t.faq.items.map((it) => `- ${strip(f(it.q))} ${strip(f(it.a))}`),
      ...(r
        ? [
            "",
            `### ${t.reviews.eyebrow} (Google)`,
            "",
            ...r.items.map((x) => `- "${x.text}" (${x.name}${x.label ? `, ${t.reviews[x.label]}` : ""})`),
            "",
            strip(t.reviews.note),
          ]
        : []),
    ].join("\n");
  };
  const llms = `# ${cfg.name} ${cfg.address.city} (${cfg.address.cityEn})

> ${strip(fill(content.en.meta.description, { everyDay: hoursFor("en").everyDay ? content.en.meta.everyDay : "" }))}

- Address: ${cfg.address.street}, ${cfg.address.postalCode} ${cfg.address.city} (${cfg.address.region}), Italy. ${content.en.visit.area}, ${cfg.address.cityEn}.
- Phone and WhatsApp: ${cfg.phoneIntl}
- Opening hours: ${hoursFor("en").sentence}
- Host: ${cfg.hostName}
- Google Maps: ${cfg.googleMapsUrl}
- Website: ${urls.it} (Italian), ${urls.en} (English)

${sec("en")}

${sec("it")}
`;
  writeFileSync(join(out, "llms.txt"), llms);
}

if (cfg.indexNowKey) writeFileSync(join(out, `${cfg.indexNowKey}.txt`), cfg.indexNowKey);

if (!cfg.vatNumber) warnings.push("vatNumber is empty in site.config.json: Italian law asks businesses to show their Partita IVA on their website.");
console.log(`Built ${site} (it + en). Photos found: ${present.length ? present.map((p) => p.file).join(", ") : "none, using the illustrations"}.`);
for (const w of warnings) console.warn(`Warning: ${w}`);
