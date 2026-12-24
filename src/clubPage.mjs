// The customer's loyalty card (/club/ and /en/club/): 5 drinks, the 6th free.
// Linked from the gold button on the table QR / NFC page (/recensione/).
//
// One tap makes a card. For a stamp the customer taps "Chiedi il timbro"; the
// staff tap the admin NFC card with their phone, and that is the OK. The page
// then shows the new stamp by itself. The stamps live on the venue server
// (site.config.json "clubServer"), never on the phone: this page can only ask.
// The QR code stays as a folded backup. Once the bar's keys are in place, a
// button saves the card in Google Wallet (Android) or Apple Wallet (iPhone).
//
// The page talks to our own address /api/club/, which vercel.json passes on to
// the server. That way the server can set a cookie: iPhones forget what a page
// saves by itself after about a week, but keep that cookie. The repeated "any
// news?" checks go straight to the server: many phones on the bar's Wi-Fi asking
// our own address every 2 seconds could look like an attack to Vercel. If Vercel
// ever answers with its "verifying your browser" page, the request also goes there.
//
// The gold VIP button on the NFC page opens /club/?add=1: the card is made at
// once, without a second tap, and the phone's wallet opens if it is ready.
// Someone who already has a card just sees it.
//
// Testing the wallets before everyone sees them: open /club/?prova=1

import { esc } from "./shell.mjs";
import { fontCss, fontPreload, DISPLAY, SANS } from "./pageKit.mjs";

const CSS = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;color-scheme:dark}
body{margin:0;min-height:100svh;background:#0b111b;color:#f9f5ec;font:1.06rem/1.5 ${SANS}}
a{color:#f2c66d}
[hidden]{display:none!important}
:focus-visible{outline:3px solid #fff;outline-offset:3px}
.top,main,footer{max-width:30rem;margin:0 auto;padding:0 18px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:10px}
.brand{font:700 1.15rem/1 ${DISPLAY};color:#f2c66d;text-decoration:none;padding:12px 0}
.lang{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid rgba(249,245,236,.35);border-radius:999px;color:inherit;font-weight:700;font-size:.92rem;text-decoration:none}
h1{margin:12px 0 0;font:600 clamp(1.8rem,8vw,2.5rem)/1.08 ${DISPLAY};text-wrap:balance}
h2{margin:30px 0 10px;font:600 1.35rem/1.2 ${DISPLAY}}
p{margin:0 0 12px}
.lead{margin:8px 0 16px;color:#d5dce7;text-wrap:pretty}
button{font:inherit;color:inherit;cursor:pointer}
.main{display:block;width:100%;min-height:62px;padding:10px 18px;border:0;border-radius:18px;background:#f2c66d;color:#0f1622;font-weight:800;font-size:1.18rem;line-height:1.25}
.main small{display:block;font-weight:600;font-size:.88rem}
.main[disabled]{opacity:.6}
.main.google{width:auto;margin:0 auto;padding:8px;background:none;border-radius:999px}
.main.google img{display:block;width:min(270px,72vw);height:auto}
.quiet{display:block;width:100%;min-height:48px;margin-top:6px;border:0;background:none;color:#f2c66d;font-weight:700;text-decoration:underline;text-underline-offset:4px}
.note{border-radius:14px;padding:12px 14px;margin:0 0 14px;background:#1d3a2b;font-weight:600}
.note.bad{background:#5a2420}
.card{margin:18px 0 0;border-radius:22px;overflow:hidden;background:#0f1622;border:1px solid rgba(242,198,109,.55)}
.photo{position:relative;aspect-ratio:375/170;background:url(/loyalty/assets/turkish-bar-night.jpg) 50% 12%/cover}
.dots{position:absolute;left:12px;right:12px;bottom:12px;display:flex;justify-content:space-between;gap:6px;padding:9px 12px;border-radius:999px;background:rgba(12,18,28,.86)}
.dots i{flex:1;max-width:40px;aspect-ratio:1;border-radius:50%;border:2px solid #f2c66d;display:grid;place-items:center}
.dots svg{width:62%;height:62%;color:#0f1622;opacity:0}
.dots .on{background:#f2c66d}.dots .on svg{opacity:1}
.dots .gift svg{color:#f2c66d;opacity:1}
.dots .gift.on{background:#35be6e;border-color:#35be6e}.dots .gift.on svg{color:#0f1622}
.in{padding:14px 16px 18px;text-align:center}
.left{font-weight:800;font-size:1.25rem;margin:0 0 2px}
.offer{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:rgba(242,198,109,.16)}
.offer b{display:block;color:#f2c66d;font-size:.9rem}
.askbox{margin:14px 0 0}
.waiting{margin:14px 0 0;padding:14px;border:2px solid #f2c66d;border-radius:18px}
.waiting b{display:block;font-size:1.18rem}
.waiting p{margin:4px 0 0}
.pulse{display:inline-block;width:.7em;height:.7em;margin-right:.45em;border-radius:50%;background:#f2c66d;animation:p 1.2s ease-in-out infinite alternate}
@keyframes p{to{opacity:.25}}
@media (prefers-reduced-motion:reduce){.pulse{animation:none}}
.in details{margin:14px 0 0}.in summary{justify-content:center;color:#f2c66d}
.qr{display:block;width:min(230px,66vw);margin:14px auto 8px;border-radius:14px;background:#fff}
.code{font-weight:800;font-size:1.25rem;letter-spacing:.08em;margin:12px 0 0}
.soft{color:#bcc7d6;font-size:.95rem}
.wallet,.wallet.google{margin-top:14px}
ol{margin:0;padding:0;list-style:none;counter-reset:n;display:grid;gap:12px}
li{counter-increment:n;display:flex;gap:12px}
li::before{content:counter(n);flex:none;display:grid;place-items:center;width:1.9em;height:1.9em;border-radius:50%;background:rgba(242,198,109,.16);color:#f2c66d;font-weight:800}
details{margin:28px 0 0;border-top:1px solid rgba(249,245,236,.2)}
summary{min-height:48px;display:flex;align-items:center;font-weight:700;cursor:pointer}
details p{color:#d5dce7;font-size:.95rem}
.del{min-height:44px;padding:0 16px;border:1px solid #d98a7e;border-radius:12px;background:none;color:#f5b5ab;font-weight:700}
footer{padding-top:22px;padding-bottom:34px;color:#bcc7d6;font-size:.95rem}
footer a{display:inline-block;padding:10px 14px 10px 0;font-weight:700}
@media (max-height:600px){h1{margin-top:4px;font-size:1.65rem}.lead{margin:6px 0 12px;font-size:1rem}}
`;

const TICK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg>`;
const GIFT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-5 0-6-5-3-5 2 0 3 3 3 5zm0 0c5 0 6-5 3-5-2 0-3 3-3 5z"/></svg>`;

// Runs in the customer's browser. Plain JavaScript, no libraries.
function browser(api, server, lang, T) {
  const KEY = "tbt_club_v2";
  const $ = (id) => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  const test = query.get("prova") === "1";
  const phone = /Android/i.test(navigator.userAgent) ? "google" : /iPhone|iPod/.test(navigator.userAgent) ? "apple" : null;
  let wallets = {};
  let card = null;
  let seen = false; // the first check goes through our own address, so the cookie is there
  let until = 0; // look for changes until then
  let asked = 0; // the bar has to say OK before then (0 = nothing asked)

  const read = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch {
      return null;
    }
  };
  const keep = (value) => {
    card = value;
    try {
      if (value) localStorage.setItem(KEY, JSON.stringify(value));
      else localStorage.removeItem(KEY);
    } catch {
      // Private browsing: the card still works until the page is closed.
    }
  };
  const say = (text, bad) => {
    $("note").hidden = !text;
    $("note").textContent = text || "";
    $("note").classList.toggle("bad", Boolean(bad));
  };
  // direct = straight to the server; otherwise through our own address, for the cookie.
  const ask = async (body, direct) => {
    const send = (url) => fetch(url, { method: "POST", body: JSON.stringify({ ...body, lang, test }) });
    if (!direct) {
      const res = await send(api);
      if (/json/.test(res.headers.get("content-type"))) return res.json();
    }
    return (await send(server)).json();
  };
  const wallet = () => (phone && wallets[phone] ? phone : null);

  // Google asks for its own button, unchanged; Apple's badge is only for its
  // developer members, so the iPhone button is plain text.
  function label(button, w) {
    button.classList.toggle("google", w === "google");
    button.innerHTML = w === "google" ? `<img src="${T.googleButton}" width="199" height="55" alt="${T.wallet.google}">` : w ? `${T.wallet[w]}<small>${T.walletHint}</small>` : T.join;
  }

  function draw() {
    const n = card ? card.stamps : 0;
    document.querySelectorAll(".dots i").forEach((dot, i) => dot.classList.toggle("on", i < 5 ? i < n : n >= 5));
    $("join").hidden = Boolean(card);
    $("mine").hidden = !card;
    $("title").textContent = card ? T.mineTitle : T.h1;
    $("del").hidden = !(card && card.key);
    const w = wallet();
    label($("start"), w);
    $("web").hidden = !w;
    $("save").hidden = !(w && card && card.key);
    if (w) label($("save"), w);
    if (!card) return;
    const left = card.goal - n;
    $("left").textContent = left === 0 ? T.ready : left === 1 ? T.one : T.many.replace("{n}", left);
    $("ask").textContent = left === 0 ? T.askFree : T.ask;
    $("ask").hidden = asked > 0;
    $("waiting").hidden = !asked;
    $("offer").hidden = !card.offer;
    $("offerText").textContent = card.offer || "";
    $("code").textContent = card.shown;
    $("qr").setAttribute("viewBox", `-4 -4 ${card.qr.size + 8} ${card.qr.size + 8}`);
    $("qrPath").setAttribute("d", card.qr.path);
    const old = read("tbt_vip_card_v1");
    $("old").hidden = !(old && old.stamps > 0 && n === 0 && card.redeemed === 0);
    if (old) $("old").textContent = T.old.replace("{n}", old.stamps);
  }

  async function refresh() {
    if (!card) return;
    try {
      const now = await ask({ do: "card", code: card.code, key: card.key }, seen);
      seen = true;
      if (now.why === "gone") {
        keep(null);
        draw();
        say(T.gone, true);
        return;
      }
      if (!now.ok || !card) return;
      const before = card;
      if (now.stamps !== before.stamps || now.redeemed !== before.redeemed) asked = 0;
      const late = asked > 0 && Date.now() > asked;
      if (late) asked = 0;
      keep({ ...card, stamps: now.stamps, redeemed: now.redeemed, goal: now.goal, offer: now.offer });
      draw();
      if (now.redeemed > before.redeemed) say(T.enjoy);
      else if (now.stamps > before.stamps) say(T.stamped);
      else if (late) say(T.noAnswer, true);
    } catch {
      // No connection: the card on the screen still works at the counter.
    }
  }
  // Looks for new stamps while the page is open, for 5 minutes at a time.
  function watch() {
    until = Date.now() + 300000;
    refresh();
  }

  // Asks the bar for a stamp (or the free drink). Only the staff can say OK.
  $("ask").onclick = async () => {
    $("ask").disabled = true;
    say("");
    try {
      const r = await ask({ do: "ask", code: card.code });
      if (r.ok) {
        asked = Date.now() + 180000;
        until = asked + 10000;
      } else say(r.why === "limit" ? T.askLimit : r.why === "gone" ? T.gone : T.offline, true);
    } catch {
      say(T.offline, true);
    }
    $("ask").disabled = false;
    draw();
  };

  async function open(which) {
    const r = await ask({ do: which, code: card.code, key: card.key }, true);
    if (r.ok) location.href = r.url;
    else say(T.noWallet, true);
  }

  // Shows a card that came whole from the server.
  function hold(r) {
    keep({ code: r.code, key: r.key, shown: r.shown, stamps: r.stamps, redeemed: r.redeemed, goal: r.goal, offer: r.offer, qr: r.qr });
    draw();
    watch();
  }

  async function start(which) {
    const buttons = document.querySelectorAll("button");
    buttons.forEach((b) => (b.disabled = true));
    say("");
    try {
      if (!card) {
        const r = await ask({ do: "new" });
        if (!r.ok) return say(r.why === "limit" ? T.limit : T.offline, true);
        hold(r);
        if (!which) scrollTo(0, 0);
      }
      if (which) await open(which);
    } catch {
      say(T.offline, true);
    } finally {
      buttons.forEach((b) => (b.disabled = false));
    }
  }

  $("start").onclick = () => start(wallet());
  $("web").onclick = () => start(null);
  $("save").onclick = () => start(wallet());
  $("del").onclick = async () => {
    if (!confirm(T.sure)) return;
    try {
      const r = await ask({ do: "delete", code: card.code, key: card.key });
      if (!r.ok && r.why !== "gone") return say(T.offline, true);
      keep(null);
      draw();
      say(T.deleted);
      scrollTo(0, 0);
    } catch {
      say(T.offline, true);
    }
  };
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && watch());
  // Every 2 seconds while waiting for the OK, else every 6.
  let ticks = 0;
  setInterval(() => document.visibilityState === "visible" && Date.now() < until && (asked || ++ticks % 3 === 0) && refresh(), 2000);

  card = read(KEY);
  draw();
  if (query.get("wallet") === "no") say(T.noWallet, true);
  // The link behind a customer's own QR code brings the card back.
  const code = query.get("c");
  if (code && (!card || card.code !== code)) {
    ask({ do: "card", code })
      .then((r) => {
        if (!r.ok) return say(T.gone, true);
        if (card && !confirm(T.replace)) return;
        hold(r);
      })
      .catch(() => say(T.offline, true));
  } else if (card) watch();
  // The phone forgot the card? The website's cookie may still know it.
  else if (query.get("add") !== "1") {
    ask({ do: "mine" })
      .then((r) => r.ok && !card && hold(r))
      .catch(() => {});
  }
  const add = query.get("add") === "1" && !card && !code;
  if (code || query.get("wallet") || query.get("add")) history.replaceState(null, "", location.pathname + (test ? "?prova=1" : ""));
  if (add) document.querySelectorAll("#start, #web").forEach((b) => (b.disabled = true));
  (phone ? ask({ do: "info" }, true) : Promise.resolve({}))
    .then((r) => {
      wallets = r;
      draw();
    })
    .catch(() => {})
    .then(() => add && start(wallet()));
}

/** ctx: { lang, t, to, cfg, fonts, urls: { self, it, en, other, home, menu, reviewPage, ogImage }, hoursSentence } */
export function renderClubPage(ctx) {
  const { lang, t, to, cfg, fonts, urls, hoursSentence } = ctx;
  const cp = t.clubPage;
  const fill = (s) => s.replace("{controller}", `${cfg.legalName}, P.IVA ${cfg.vatNumber}`).replace("{phone}", cfg.phoneIntl);
  const words = JSON.stringify({ ...cp.js, h1: cp.h1, join: cp.join, googleButton: `/club/google-wallet-${lang}.svg` }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cp.title)}</title>
<meta name="description" content="${esc(cp.description)}">
<link rel="canonical" href="${urls.self}">
<link rel="alternate" hreflang="it" href="${urls.it}">
<link rel="alternate" hreflang="en" href="${urls.en}">
<link rel="alternate" hreflang="x-default" href="${urls.it}">
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#0b111b">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(cp.title)}">
<meta property="og:description" content="${esc(cp.description)}">
<meta property="og:url" content="${urls.self}">
<meta property="og:image" content="${urls.ogImage}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${fontPreload(fonts)}
<style>${(fontCss(fonts) + CSS).replace(/\n/g, "")}</style>
</head>
<body>
<header class="top"><a class="brand" href="${urls.home}">Turkish Bar</a><a class="lang" href="${urls.other}" hreflang="${to.htmlLang}" lang="${to.htmlLang}">${esc(t.langSwitch.short)}</a></header>
<main>
<h1 id="title">${esc(cp.h1)}</h1>
<p id="note" class="note" role="status" style="margin-top:14px" hidden></p>
<div id="join"><p class="lead">${esc(cp.lead)}</p>
<noscript><p class="note bad">${esc(cp.noscript)}</p></noscript>
<button type="button" id="start" class="main">${esc(cp.join)}</button>
<button type="button" id="web" class="quiet" hidden>${esc(cp.web)}</button></div>
<section class="card" aria-label="${esc(cp.cardLabel)}">
<div class="photo"><div class="dots" aria-hidden="true">${`<i>${TICK}</i>`.repeat(5)}<i class="gift">${GIFT}</i></div></div>
<div id="mine" class="in" hidden>
<p id="left" class="left"></p>
<div class="askbox"><button type="button" id="ask" class="main">${esc(cp.ask)}</button>
<div id="waiting" class="waiting" role="status" hidden><b><span class="pulse" aria-hidden="true"></span>${esc(cp.wait)}</b><p class="soft">${esc(cp.waitHint)}</p></div></div>
<p class="code">${esc(cp.number)} <span id="code"></span></p>
<p id="offer" class="offer" hidden><b>${esc(cp.offer)}</b><span id="offerText"></span></p>
<p id="old" class="offer" hidden></p>
<button type="button" id="save" class="main wallet" hidden></button>
<details><summary>${esc(cp.backup)}</summary>
<svg id="qr" class="qr" role="img" aria-label="${esc(cp.qrLabel)}" shape-rendering="crispEdges"><path id="qrPath" fill="#000"/></svg>
<p>${esc(cp.screenshot)}</p></details>
</div>
</section>
<h2>${esc(cp.howTitle)}</h2>
<ol>${cp.steps.map((s) => `<li><span>${esc(s)}</span></li>`).join("")}</ol>
<details><summary>${esc(cp.privacyTitle)}</summary>
${cp.privacy.map((p) => `<p>${esc(fill(p))}</p>`).join("\n")}
<p><button type="button" id="del" class="del" hidden>${esc(cp.del)}</button></p>
</details>
</main>
<footer><p>${esc(hoursSentence)}</p><a href="${urls.menu}">${esc(cp.quickMenu)}</a><a href="${urls.reviewPage}">${esc(cp.quickReview)}</a><a href="tel:${cfg.phoneHref}">${esc(cp.quickCall)}</a></footer>
<script>(${browser.toString()})(${JSON.stringify(cfg.clubApi)},${JSON.stringify(`${cfg.clubServer}/api/club`)},${JSON.stringify(lang)},${words})</script>
</body>
</html>
`;
}
