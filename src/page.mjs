import { lightsSvg, skySvg, moonSvg, sceneSvg, teaGlassSvg, dayArt, icons, factIcons, sharedDefs, fireflies, leafLight, frameLines, spandrelSvg } from "./art.mjs";

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

// Eight-pointed star (a classic Ottoman tile motif) that sits at the top of each arch frame.
const keystone = `<svg class="keystone" viewBox="-20 -20 40 40" aria-hidden="true" focusable="false"><g class="ks-star"><rect x="-10.5" y="-10.5" width="21" height="21" transform="rotate(45)"/><rect x="-10.5" y="-10.5" width="21" height="21"/></g><circle class="ks-ring" r="6.2"/><circle class="ks-core" r="3"/></svg>`;

// Ottoman pointed arch, Liberty florals in the corners, brass line, beads and a star on top.
const framed = (inner, mod, extra = "") =>
  `<div class="arch-frame arch-frame--${mod}">${extra}${spandrelSvg("l")}${spandrelSvg("r")}${inner}${frameLines()}${keystone}</div>`;

function img(photo, lang, cls, extra = "") {
  const size = photo.size ? ` width="${photo.size.w}" height="${photo.size.h}"` : "";
  return `<img${cls ? ` class="${cls}"` : ""} src="/foto/${esc(photo.file)}" alt="${esc(photo[lang])}"${size}${extra}>`;
}

// ctx: { lang, other, t, to, cfg, f, css, js, urls, hours, photos, jsonLd, year }
export function renderPage(ctx) {
  const { lang, other, t, to, cfg, f, css, js, urls, hours, photos, jsonLd, year, reviews } = ctx;
  const ids = t.ids;
  const city = lang === "en" ? cfg.address.cityEn : cfg.address.city;
  const tel = `tel:${cfg.phoneHref}`;
  const ext = ` target="_blank" rel="noopener"`;
  const navItems = [
    [ids.about, t.nav.about],
    [ids.menu, t.nav.menu],
    [ids.study, t.nav.study],
    [ids.groups, t.nav.groups],
    [ids.visit, t.nav.visit],
  ];
  const navList = navItems.map(([id, label]) => `<li><a href="#${id}">${esc(label)}</a></li>`).join("");
  const statusChip = `<p class="status" data-status data-state="unknown"><span class="dot" aria-hidden="true"></span><span data-status-text>${esc(hours.short)}</span></p>`;
  const langLink = (cls, inner) =>
    `<a class="${cls}" href="${to.path}" hreflang="${other}" lang="${other}" title="${esc(t.langSwitch.title)}">${inner}</a>`;

  const heroText = `<div class="hero-text">
<p class="eyebrow">${esc(t.hero.eyebrow)}</p>
<h1 id="hero-title"><span class="h1-name">Turkish Bar</span><span class="sr-only">, </span><span class="h1-line">${esc(t.hero.line)}</span></h1>
<p class="lead">${esc(t.hero.lead)}</p>
<div class="hero-actions">
<a class="btn btn-primary" href="${esc(urls.directions)}"${ext}>${icons.nav}<span>${esc(t.hero.primary)}</span></a>
<a class="btn btn-ghost" href="${tel}">${icons.phone}<span>${esc(f(t.hero.secondary))}</span></a>
</div>
${statusChip}
</div>`;

  const hero = photos.hero
    ? `<section class="hero hero--photo" aria-labelledby="hero-title" data-hero data-ink="0">
${skySvg()}${lightsSvg()}${fireflies(16, 5)}
<div class="wrap hero-content">
${heroText}
${framed(`<figure class="arch arch--hero">${img(photos.hero, lang, "", ' fetchpriority="high"')}</figure>`, "night", '<div class="halo" aria-hidden="true"></div>')}
</div>
</section>`
    : `<section class="hero" aria-labelledby="hero-title" data-hero data-ink="0">
${skySvg()}${moonSvg()}${lightsSvg()}${fireflies(16, 5)}
<div class="hero-scene-wrap">${sceneSvg(esc(t.hero.sceneAlt))}</div>
<div class="hero-shade" aria-hidden="true"></div>
<div class="wrap hero-content">${heroText}</div>
</section>`;

  const facts = `<div class="facts" data-ink="0"><ul aria-label="${esc(lang === "en" ? "At a glance" : "In breve")}">${t.facts
    .map((x, i) => `<li>${factIcons[i] || ""}<span>${esc(x)}</span></li>`)
    .join("")}</ul></div>`;

  const archInner = photos.about
    ? img(photos.about, lang, "", ' loading="lazy"')
    : `${teaGlassSvg(esc(t.about.artAlt))}<div class="tiles" aria-hidden="true"></div>`;

  const about = `<section class="section section--paper" data-ink="2" id="${ids.about}" aria-labelledby="about-title">
<div class="wrap about-grid">
<div class="about-copy">
<p class="eyebrow">${esc(t.about.eyebrow)}</p>
<h2 id="about-title">${esc(t.about.title)}</h2>
<p>${esc(t.about.p1)}</p>
${cfg.hostName ? `<p class="host">${esc(f(t.about.host))}</p>` : ""}
<p>${esc(t.about.p3)}</p>
</div>
<div class="about-visual">
${framed(`<figure class="arch">${archInner}</figure>`, "day")}
<p class="arch-note">${esc(t.about.archNote)}</p>
</div>
</div>
</section>`;

  const day = `<section class="section section--night section--glow" data-ink="1" id="${ids.menu}" aria-labelledby="menu-title">
${fireflies(10, 9, 5, 95)}
<div class="wrap">
<div class="section-head center"><p class="eyebrow">${esc(t.day.eyebrow)}</p><h2 id="menu-title">${esc(t.day.title)}</h2><p>${esc(t.day.intro)} ${esc(hours.sentence)}</p></div>
<ul class="day-grid">
${t.day.cards
  .map(
    (c, i) => `<li class="day-card"><div class="day-art">${dayArt[i]}</div><div class="day-body"><p class="day-time">${esc(c.time)}</p><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><ul class="tags">${c.tags
      .map((x) => `<li>${esc(x)}</li>`)
      .join("")}</ul></div></li>`
  )
  .join("\n")}
</ul>
<p class="day-note"><strong>${esc(t.day.note)}</strong></p>
</div>
</section>`;

  const stars = `<span class="stars" aria-hidden="true">${icons.star.repeat(5)}</span>`;
  const reviewsSection = reviews
    ? `<section class="section section--paper" data-ink="2" id="${ids.reviews}" aria-labelledby="reviews-title">
<div class="wrap">
<div class="section-head center"><p class="eyebrow">${esc(t.reviews.eyebrow)}</p><h2 id="reviews-title">${esc(t.reviews.title)}</h2><p class="rating-line">${stars}<span>${esc(f(t.reviews.rating))}</span></p></div>
<ul class="review-grid${reviews.items.length % 3 && reviews.items.length % 2 === 0 ? " review-grid--2" : ""}">
${reviews.items
  .map(
    (r) => `<li class="review"><figure><blockquote${r.lang !== lang ? ` lang="${r.lang}"` : ""}><p>${esc(r.text)}</p></blockquote><figcaption><span class="review-name">${esc(r.name)}</span>${
      r.label ? `<span class="review-label">${esc(t.reviews[r.label])}</span>` : ""
    }</figcaption></figure></li>`
  )
  .join("\n")}
</ul>
<p class="reviews-more"><a class="btn btn-ink" href="${esc(reviews.url)}"${ext}>${icons.star}<span>${esc(t.reviews.more)}</span></a></p>
<p class="reviews-note">${esc(t.reviews.note)}</p>
</div>
</section>`
    : "";

  const gallery =
    photos.gallery.length >= 2
      ? `<section class="section section--paper" data-ink="1" aria-labelledby="gallery-title">
<div class="wrap">
<div class="section-head"><p class="eyebrow">${esc(t.gallery.eyebrow)}</p><h2 id="gallery-title">${esc(t.gallery.title)}</h2></div>
<ul class="gallery-grid">${photos.gallery.map((p) => `<li>${img(p, lang, "", ' loading="lazy"')}</li>`).join("")}</ul>
</div>
</section>`
      : "";

  const st = t.study;
  const study = `<section class="section section--leaf" data-ink="0" id="${ids.study}" aria-labelledby="study-title">
${leafLight()}
<div class="wrap study-grid">
<div class="study-copy">
<p class="eyebrow">${esc(st.eyebrow)}</p>
<h2 id="study-title">${esc(st.title)}</h2>
<p>${esc(f(st.text))}</p>
<ul class="study-list">
${st.points.map((x, i) => `<li>${[icons.wifi, icons.tree, icons.cup, icons.book][i] || icons.laptop}<span>${esc(f(x))}</span></li>`).join("\n")}
</ul>
</div>
<div class="study-card" data-study>
<p class="study-card-title">${icons.laptop}<span>${esc(st.today)}</span></p>
<div class="tl" data-tl hidden>
<div class="tl-track" data-tl-track><span class="tl-now" data-tl-now><span class="tl-now-label">${esc(st.now)}</span></span></div>
<div class="tl-scale" data-tl-scale></div>
</div>
<p class="study-live" data-study-text>${esc(hours.sentence)}</p>
<a class="btn btn-primary btn-block" href="${esc(urls.directions)}"${ext}>${icons.nav}<span>${esc(t.hero.primary)}</span></a>
</div>
</div>
</section>`;

  const options = t.groups.options.map((o, i) => `<option${i === 0 ? " selected" : ""}>${esc(o)}</option>`).join("");
  const groups = `<section class="section section--paper-2" data-ink="1" id="${ids.groups}" aria-labelledby="groups-title">
<div class="wrap groups-grid">
<div class="groups-copy">
<p class="eyebrow">${esc(t.groups.eyebrow)}</p>
<h2 id="groups-title">${esc(t.groups.title)}</h2>
<p>${esc(t.groups.text)}</p>
<p class="call-line">${icons.phone}<span>${esc(t.groups.orCall)} <a href="${tel}">${esc(lang === "en" ? cfg.phoneIntl : cfg.phoneDisplay)}</a></span></p>
</div>
<form class="form-card" id="group-form" action="https://wa.me/${cfg.whatsapp}" method="get">
<div class="field"><label for="g-name">${esc(t.groups.name)}</label><input id="g-name" name="name" type="text" autocomplete="given-name" maxlength="60" required></div>
<div class="field-row">
<div class="field"><label for="g-date">${esc(t.groups.date)}</label><input id="g-date" name="date" type="date" required></div>
<div class="field"><label for="g-people">${esc(t.groups.people)}</label><select id="g-people" name="people">${options}</select></div>
</div>
<div class="field"><label for="g-notes">${esc(t.groups.notes)}</label><textarea id="g-notes" name="notes" rows="3" maxlength="400" placeholder="${esc(t.groups.notesPh)}"></textarea></div>
<button class="btn btn-primary btn-block" type="submit">${icons.chat}<span>${esc(t.groups.submit)}</span></button>
<p class="form-help">${esc(t.groups.help)}</p>
</form>
</div>
</section>`;

  const rows = hours.rows
    .map(
      (r, i) =>
        `<tr data-day="${i}"><th scope="row">${esc(r.day)}<span class="today-tag">${esc(t.visit.today)}</span></th><td>${esc(r.text)}</td></tr>`
    )
    .join("");
  const visit = `<section class="section section--night" data-ink="0" id="${ids.visit}" aria-labelledby="visit-title">
<div class="wrap">
<div class="section-head"><p class="eyebrow">${esc(t.visit.eyebrow)}</p><h2 id="visit-title">${esc(t.visit.title)}</h2></div>
<div class="visit-grid">
<div class="visit-col">
<div class="card">
<h3>${icons.clock}<span>${esc(t.visit.hoursTitle)}</span></h3>
${statusChip}
<table class="hours"><caption class="sr-only">${esc(t.visit.hoursTitle)}</caption><tbody>${rows}</tbody></table>
</div>
<div class="card">
<h3>${icons.pin}<span>${esc(t.visit.addressTitle)}</span></h3>
<address class="address">Turkish Bar<br>${esc(cfg.address.street)}<br>${esc(cfg.address.postalCode)} ${esc(cfg.address.city)} (${esc(cfg.address.region)})</address>
<p class="address-area">${esc(t.visit.area)}, ${esc(city)}</p>
<p class="parking">${icons.parking}<span>${esc(t.visit.parking)}</span></p>
<div class="visit-actions">
<a class="btn btn-primary" href="${esc(urls.directions)}"${ext}>${icons.nav}<span>${esc(t.visit.directions)}</span></a>
<a class="btn btn-ghost" href="${esc(urls.apple)}"${ext}>${icons.map}<span>${esc(t.visit.apple)}</span></a>
<a class="btn btn-ghost" href="${tel}">${icons.phone}<span>${esc(t.call)} ${esc(lang === "en" ? cfg.phoneIntl : cfg.phoneDisplay)}</span></a>
<a class="text-link" href="${esc(urls.maps)}"${ext}>${icons.star}<span>${esc(t.visit.reviews)}</span></a>
</div>
</div>
</div>
<div class="map-card">
<div class="map-inner">
<span class="map-pin" aria-hidden="true">${icons.pin}</span>
<button class="btn btn-ghost" type="button" data-load-map="${esc(urls.embed)}" data-title="${esc(t.visit.mapTitle)}">${icons.map}<span>${esc(t.visit.mapButton)}</span></button>
<p class="map-note">${esc(t.visit.mapNote)}</p>
</div>
</div>
</div>
</div>
</section>`;

  const faq = `<section class="section section--paper" data-ink="2" id="${ids.faq}" aria-labelledby="faq-title">
<div class="wrap">
<div class="section-head center"><p class="eyebrow">${esc(t.faq.eyebrow)}</p><h2 id="faq-title">${esc(t.faq.title)}</h2></div>
<div class="faq-list">
${t.faq.items.map((it) => `<details><summary>${esc(f(it.q))}${icons.plus}</summary><p>${esc(f(it.a))}</p></details>`).join("\n")}
</div>
</div>
</section>`;

  const social = [
    cfg.social.instagram && `<a href="${esc(cfg.social.instagram)}"${ext}>Instagram</a>`,
    cfg.social.facebook && `<a href="${esc(cfg.social.facebook)}"${ext}>Facebook</a>`,
  ].filter(Boolean);

  const footer = `<footer class="site-footer" data-ink="1">
<div class="wrap">
<div class="footer-grid">
<div class="footer-brand"><span class="brand-name">Turkish Bar</span><p>${esc(t.footer.tagline)}</p>${social.length ? `<p>${social.join(" · ")}</p>` : ""}</div>
<div><h2>${esc(t.visit.addressTitle)}</h2><p>${esc(cfg.address.street)}<br>${esc(cfg.address.postalCode)} ${esc(cfg.address.city)} (${esc(cfg.address.region)})<br><a href="${tel}">${esc(cfg.phoneIntl)}</a></p></div>
<div><h2>${esc(t.visit.hoursTitle)}</h2><p>${esc(hours.sentence)}</p><p>${langLink("", esc(t.footer.langLine))}</p></div>
</div>
<div class="footer-bottom"><p>© ${year} Turkish Bar · ${esc(cfg.address.street)}, ${esc(cfg.address.postalCode)} ${esc(cfg.address.city)}</p>${
    cfg.vatNumber ? `<p>${esc(t.footer.vat)} ${esc(cfg.vatNumber)}</p>` : ""
  }</div>
</div>
</footer>`;

  const pageData = {
    lang,
    week: hours.week,
    dayNames: t.days,
    status: t.status,
    whatsapp: cfg.whatsapp,
    group: { msg: t.groups.msg, msgDate: t.groups.msgDate, msgNotes: t.groups.msgNotes },
    menu: { open: t.nav.open, close: t.nav.close },
    study: { open: t.study.liveOpen, closed: t.study.liveClosed, h: t.study.hourShort },
  };

  const title = t.meta.title;
  const description = f(t.meta.description);
  const preloadHero = photos.hero
    ? `<link rel="preload" as="image" href="/foto/${esc(photos.hero.file)}" fetchpriority="high">\n`
    : "";

  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${urls.self}">
<link rel="alternate" hreflang="it" href="${urls.it}">
<link rel="alternate" hreflang="en" href="${urls.en}">
<link rel="alternate" hreflang="x-default" href="${urls.it}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0c1a1f">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Turkish Bar ${esc(city)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${urls.self}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:locale:alternate" content="${ctx.to.locale}">
<meta property="og:image" content="${urls.ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.meta.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/fraunces-latin-standard-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/instrument-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${preloadHero}<style>${css}</style>
<script type="application/ld+json">${json(jsonLd)}</script>
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
${sharedDefs()}
<header class="site-header">
<div class="wrap header-inner">
<a class="brand" href="${t.path}"><img src="/favicon.svg" alt="" width="34" height="34"><span class="brand-name">Turkish Bar</span><span class="brand-city">${esc(city)}</span></a>
<nav class="nav" aria-label="${esc(lang === "en" ? "Main" : "Principale")}">
<ul class="nav-links">${navList}</ul>
<div class="header-actions">
${langLink("lang", `${icons.globe}<span>${esc(t.langSwitch.short)}</span><span class="sr-only">${esc(t.langSwitch.label)}</span>`)}
<a class="btn btn-primary header-call" href="${tel}">${icons.phone}<span>${esc(t.call)}</span></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-panel" aria-label="${esc(t.nav.open)}"><span class="icon-open">${icons.menu}</span><span class="icon-close">${icons.close}</span></button>
</div>
</nav>
</div>
<div class="mobile-panel" id="mobile-panel">
<ul>${navList}</ul>
<a class="btn btn-primary" href="${tel}">${icons.phone}<span>${esc(t.call)} ${esc(lang === "en" ? cfg.phoneIntl : cfg.phoneDisplay)}</span></a>
</div>
</header>
<main id="main">
${hero}
${facts}
<div class="tiles" aria-hidden="true" data-ink="2"></div>
${about}
${day}
${reviewsSection}
${study}
${gallery}
${groups}
${visit}
<div class="tiles" aria-hidden="true" data-ink="2"></div>
${faq}
</main>
${footer}
<nav class="mobile-bar" aria-label="${esc(lang === "en" ? "Quick actions" : "Azioni rapide")}">
<a class="btn btn-primary" href="${esc(urls.directions)}"${ext}>${icons.nav}<span>${esc(lang === "en" ? "Directions" : "Indicazioni")}</span></a>
<a class="btn btn-ghost" href="${tel}">${icons.phone}<span>${esc(t.call)}</span></a>
</nav>
<script type="application/json" id="bar-data">${json(pageData)}</script>
<script>${js}</script>
</body>
</html>
`;
}

export function render404({ t, css, cfg }) {
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.it.notFound.title)} | Turkish Bar Torino</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>${css}</style>
</head>
<body>
<main class="nf">
<div>
<h1>${esc(t.it.notFound.title)}</h1>
<p>${esc(t.it.notFound.text)}</p>
<p><a class="btn btn-primary" href="/">${esc(t.it.notFound.cta)}</a></p>
<p lang="en" style="margin-top:36px">${esc(t.en.notFound.text)} <a href="/en/">${esc(t.en.notFound.cta)}</a></p>
<p style="margin-top:20px">${esc(cfg.address.street)}, ${esc(cfg.address.postalCode)} ${esc(cfg.address.city)} · <a href="tel:${cfg.phoneHref}">${esc(cfg.phoneIntl)}</a></p>
</div>
</main>
</body>
</html>
`;
}
