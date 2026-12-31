// The customer's loyalty card (/club/ and /en/club/): 5 drinks, the 6th free.
// Linked from the tap page (/recensione/), where most people make their card and
// ask for stamps. This page adds the rest: the QR code as a folded backup, the
// card number, how it works, the data and the delete button.
//
// One tap makes a card. For a stamp the customer taps "Chiedi il timbro"; the
// staff tap the admin NFC card with their phone, and that is the OK. Everything
// that talks to the server is in clubCore.mjs.
//
// /club/?add=1 makes the card at once, and the phone's wallet opens if it is
// ready: the tap page uses it only when JavaScript is off or old. Someone who
// already has a card just sees it.
//
// Testing the wallets before everyone sees them: open /club/?prova=1

import { esc } from "./shell.mjs";
import { fontCss, fontPreload, DISPLAY, SANS, SLIDE_IN } from "./pageKit.mjs";
import { clubCore } from "./clubCore.mjs";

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
${SLIDE_IN}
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

// Runs in the customer's browser, after clubCore. Plain JavaScript, no libraries.
function browser(api, server, lang, T) {
  const $ = (id) => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  const say = (text, bad) => {
    $("note").hidden = !text;
    $("note").textContent = text || "";
    $("note").classList.toggle("bad", Boolean(bad));
  };
  const club = clubCore(api, server, lang, T, { draw, say });

  function draw() {
    const card = club.card;
    const n = card ? card.stamps : 0;
    document.querySelectorAll(".dots i").forEach((dot, i) => dot.classList.toggle("on", i < 5 ? i < n : n >= 5));
    $("join").hidden = Boolean(card);
    $("mine").hidden = !card;
    $("title").textContent = card ? T.mineTitle : T.h1;
    $("del").hidden = !(card && card.key);
    const w = club.wallet();
    club.label($("start"), w);
    $("web").hidden = !w;
    $("save").hidden = !(w && card && card.key);
    if (w) club.label($("save"), w);
    if (!card) return;
    $("left").textContent = club.left();
    $("ask").textContent = n >= card.goal ? T.askFree : T.ask;
    $("ask").hidden = club.asked > 0;
    $("waiting").hidden = !club.asked;
    $("offer").hidden = !card.offer;
    $("offerText").textContent = card.offer || "";
    $("code").textContent = card.shown;
    $("qr").setAttribute("viewBox", `-4 -4 ${card.qr.size + 8} ${card.qr.size + 8}`);
    $("qrPath").setAttribute("d", card.qr.path);
    const old = club.old();
    $("old").hidden = !(old && old.stamps > 0 && n === 0 && card.redeemed === 0);
    if (old) $("old").textContent = T.old.replace("{n}", old.stamps);
  }

  $("ask").onclick = async () => {
    $("ask").disabled = true;
    await club.request();
    $("ask").disabled = false;
  };

  async function start(wallet) {
    const buttons = document.querySelectorAll("button");
    buttons.forEach((b) => (b.disabled = true));
    say("");
    const had = club.card;
    if (await club.make()) {
      if (!had && !wallet) scrollTo(0, 0);
      if (wallet) await club.save();
    }
    buttons.forEach((b) => (b.disabled = false));
  }

  $("start").onclick = () => start(club.wallet());
  $("web").onclick = () => start(null);
  $("save").onclick = () => start(club.wallet());
  $("del").onclick = () => confirm(T.sure) && club.remove();

  draw();
  if (query.get("wallet") === "no") say(T.noWallet, true);
  // The link behind a customer's own QR code brings the card back.
  const code = query.get("c");
  if (code && (!club.card || club.card.code !== code)) {
    club
      .ask({ do: "card", code })
      .then((r) => {
        if (!r.ok) return say(T.gone, true);
        if (club.card && !confirm(T.replace)) return;
        club.hold(r);
      })
      .catch(() => say(T.offline, true));
  } else if (club.card) club.watch();
  else if (query.get("add") !== "1") club.recall();
  const add = query.get("add") === "1" && !club.card && !code;
  if (code || query.get("wallet") || query.get("add")) history.replaceState(null, "", location.pathname + (club.test ? "?prova=1" : ""));
  if (add) document.querySelectorAll("#start, #web").forEach((b) => (b.disabled = true));
  club.info().then(() => add && start(club.wallet()));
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
<details id="dati"><summary>${esc(cp.privacyTitle)}</summary>
${cp.privacy.map((p) => `<p>${esc(fill(p))}</p>`).join("\n")}
<p><button type="button" id="del" class="del" hidden>${esc(cp.del)}</button></p>
</details>
</main>
<footer><p>${esc(hoursSentence)}</p><a href="${urls.menu}">${esc(cp.quickMenu)}</a><a href="${urls.reviewPage}">${esc(cp.quickReview)}</a><a href="tel:${cfg.phoneHref}">${esc(cp.quickCall)}</a></footer>
<script>${clubCore.toString()}
(${browser.toString()})(${JSON.stringify(cfg.clubApi)},${JSON.stringify(`${cfg.clubServer}/api/club`)},${JSON.stringify(lang)},${words})</script>
</body>
</html>
`;
}
