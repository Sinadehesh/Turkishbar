// The customer VIP Club & digital loyalty card (/club/ and /en/club/):
// Linked from the Gold "VIP Club" button on the 3-button NFC page (/recensione/
// and /en/review/). Works instantly in any phone browser with zero app download:
// - Persists Member ID, name, stamps (0..5), and redeemed free drinks locally
// - Supports automatic counter NFC/QR tap-to-stamp (?stamp=1&k=mimo21a)
// - Supports live offer sync (?offer=...)
// - Supports counter bartender PIN stamping & free-drink redemption (PIN: 2026)

import { esc } from "./shell.mjs";
import { fontCss, fontPreload, DISPLAY, SANS } from "./pageKit.mjs";

const CSS = `
:root{--bg:#0b111b;--surface:#121b2b;--surface-2:#19253a;--gold:#f2c66d;--gold-soft:rgba(242,198,109,.16);--gold-border:rgba(242,198,109,.36);--cream:#f9f5ec;--muted:#9fb0c7;--ok:#35be6e;--radius:22px}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{font-family:${SANS};background:radial-gradient(circle at 18% 0%,rgba(242,198,109,.14),transparent 40%),radial-gradient(circle at 86% 18%,rgba(35,155,86,.16),transparent 42%),var(--bg);color:var(--cream);min-height:100svh;line-height:1.45;padding:14px 14px 48px}
a{color:inherit}
:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
.wrap{max-width:440px;margin:0 auto}
.top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:16px}
.brand{font:700 1.1rem/1 ${DISPLAY};color:var(--gold);text-decoration:none}
.top-links{display:flex;align-items:center;gap:8px}
.pill-link{display:inline-flex;align-items:center;min-height:38px;padding:0 13px;border:1px solid rgba(249,245,236,.24);border-radius:999px;font-weight:700;font-size:.84rem;text-decoration:none;background:rgba(18,27,43,.7);transition:border-color .2s,background .2s}
.pill-link:hover{border-color:var(--gold);background:var(--gold-soft)}
.hero-head{text-align:center;margin-bottom:16px}
.hero-head h1{font:600 clamp(1.65rem,7vw,2.15rem)/1.1 ${DISPLAY};margin-bottom:6px}
.hero-head p{font-size:.92rem;color:var(--muted)}
.toast{display:none;margin-bottom:14px;padding:12px 15px;border-radius:16px;font-size:.9rem;font-weight:700;text-align:center;border:1px solid rgba(53,190,110,.55);background:rgba(35,155,86,.22);color:#d7ffe6}
.toast.show{display:block;animation:pop .3s ease}
.toast.warn{border-color:var(--gold-border);background:var(--gold-soft);color:var(--gold)}
@keyframes pop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.wallet-pass{background:#0f1622;border-radius:26px;overflow:hidden;border:1.5px solid rgba(242,198,109,.44);box-shadow:0 26px 58px rgba(0,0,0,.58);margin-bottom:16px}
.pass-header{display:flex;align-items:center;justify-content:space-between;padding:15px 17px 11px}
.pass-logo{display:flex;align-items:center;gap:10px}
.pass-logo img{width:38px;height:38px;border-radius:50%;border:1px solid var(--gold-border)}
.pass-logo-text strong{display:block;font-family:${DISPLAY};font-size:.96rem;letter-spacing:.03em}
.pass-logo-text span{font-size:.67rem;color:var(--gold);letter-spacing:.08em;font-weight:700}
.pass-header-right{text-align:right}
.pass-header-right small{display:block;font-size:.63rem;color:var(--gold);letter-spacing:.08em;font-weight:700}
.pass-header-right strong{font-size:1.15rem;color:var(--cream)}
.pass-strip{position:relative;width:100%;aspect-ratio:375/154;background:#090e17;overflow:hidden}
.pass-strip img{width:100%;height:100%;object-fit:cover;object-position:50% 10%;display:block;filter:contrast(1.06) saturate(1.1)}
.pass-strip::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(10,15,24,.12) 0%,rgba(10,15,24,.18) 45%,rgba(10,15,24,.88) 100%)}
.photo-btn{position:absolute;top:10px;right:10px;z-index:3;border:1px solid var(--gold-border);background:rgba(15,22,34,.78);color:var(--cream);border-radius:999px;padding:5px 10px;font-size:.72rem;font-weight:700;cursor:pointer}
.stamp-bar{position:absolute;left:11px;right:11px;bottom:10px;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;border-radius:999px;background:rgba(12,18,28,.85);border:1px solid rgba(242,198,109,.48);backdrop-filter:blur(6px)}
.stamps{display:flex;gap:6px}
.stamp-dot{width:29px;height:29px;border-radius:50%;border:1.5px solid rgba(242,198,109,.55);display:grid;place-items:center;font-size:.76rem;font-weight:700;color:var(--muted);background:rgba(255,255,255,.05);transition:transform .2s ease,background .2s ease}
.stamp-dot.filled{background:var(--gold);color:#0f1622;border-color:var(--gold);transform:scale(1.06)}
.stamp-dot.free-ready{background:var(--ok);border-color:var(--ok);color:#072011;transform:scale(1.06)}
.stamp-label{text-align:right;font-size:.66rem;line-height:1.2}
.stamp-label strong{display:block;color:var(--gold);font-size:.74rem}
.pass-fields{padding:15px 17px 13px;display:grid;gap:12px}
.field label{display:block;font-size:.63rem;font-weight:700;letter-spacing:.09em;color:var(--gold);margin-bottom:2px}
.field .val{font-size:.94rem;color:var(--cream);font-weight:600}
.field-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pass-nfc-footer{margin:2px 17px 17px;padding:11px 13px;border-radius:15px;background:rgba(255,255,255,.05);border:1px dashed rgba(242,198,109,.36);display:flex;align-items:center;justify-content:space-between;gap:10px}
.pass-nfc-footer small{color:var(--muted);font-size:.75rem;display:block}
.pass-nfc-footer strong{font-size:.84rem;color:var(--cream)}
.nfc-pill{padding:6px 10px;border-radius:999px;background:var(--gold-soft);border:1px solid var(--gold-border);color:var(--gold);font-size:.72rem;font-weight:700;white-space:nowrap}
.action-row{display:grid;gap:10px;margin-bottom:14px}
.btn{width:100%;border:none;border-radius:16px;padding:14px 16px;font-family:${SANS};font-size:.98rem;font-weight:700;cursor:pointer;transition:transform .14s ease,opacity .15s ease;text-align:center;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.btn:active{transform:scale(.98)}
.btn-gold{background:linear-gradient(135deg,#ffd27f 0%,#f2a93b 55%,#e8902a 100%);color:#12161c;box-shadow:0 10px 28px -8px rgba(242,169,59,.6)}
.btn-green{background:linear-gradient(135deg,#33bd6c 0%,#229954 55%,#197841 100%);color:#ffffff;box-shadow:0 10px 28px -8px rgba(42,175,98,.6)}
.btn-ghost{background:var(--surface);color:var(--cream);border:1px solid rgba(255,255,255,.14)}
.box{background:var(--surface);border:1px solid rgba(255,255,255,.09);border-radius:var(--radius);padding:16px;margin-bottom:14px}
.box h2{font-size:.98rem;color:var(--gold);margin-bottom:8px}
.box p,.box li{font-size:.86rem;color:var(--muted)}
.box ol{padding-left:18px;display:grid;gap:6px}
.name-form{display:flex;gap:8px}
.name-form input{flex:1;min-width:0;background:#0c1320;border:1px solid rgba(255,255,255,.16);border-radius:12px;color:var(--cream);padding:10px 12px;font-size:.9rem;font-family:${SANS}}
.name-form input:focus{outline:2px solid var(--gold);border-color:transparent}
.name-form button{border:none;border-radius:12px;padding:10px 14px;background:var(--gold-soft);border:1px solid var(--gold-border);color:var(--gold);font-weight:700;font-size:.85rem;cursor:pointer;white-space:nowrap}
.quick-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.qbtn{display:grid;place-items:center;text-align:center;padding:11px 8px;border-radius:14px;text-decoration:none;font-size:.8rem;font-weight:700;background:var(--surface);border:1px solid rgba(255,255,255,.11);color:var(--cream)}
.qbtn:hover{border-color:var(--gold)}
.qbtn.green{border-color:rgba(53,190,110,.45);background:rgba(35,155,86,.16);color:#c8ffd9}
.modal-bg{position:fixed;inset:0;background:rgba(6,10,16,.78);backdrop-filter:blur(6px);display:none;place-items:center;padding:16px;z-index:50}
.modal-bg.open{display:grid}
.modal{width:100%;max-width:360px;background:var(--surface);border:1px solid var(--gold-border);border-radius:22px;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.6)}
.modal h3{font-size:1.05rem;color:var(--gold);margin-bottom:6px}
.modal p{font-size:.86rem;color:var(--muted);margin-bottom:12px}
.pin-input{width:100%;background:#0c1320;border:1px solid rgba(255,255,255,.2);border-radius:12px;color:var(--cream);padding:12px;font-size:1.2rem;letter-spacing:.3em;text-align:center;margin-bottom:10px}
.pin-err{display:none;color:#ff8f8f;font-size:.82rem;margin-bottom:10px;text-align:center}
.pin-err.show{display:block}
.modal-btns{display:grid;gap:8px}
.rewards-meta{margin-top:8px;font-size:.78rem;color:var(--gold);text-align:center}
footer{text-align:center;font-size:.82rem;color:var(--muted);padding-top:6px}
footer p{margin:4px 0}
footer a{color:var(--cream);font-weight:600}
`;

/**
 * ctx: { lang, t, to, cfg, fonts, urls: { self, it, en, other, home, menu, reviewPage, ogImage }, hoursSentence, hoursShort }
 */
export function renderClubPage(ctx) {
  const { lang, t, to, cfg, fonts, urls, hoursSentence, hoursShort } = ctx;
  const cp = t.clubPage;
  const i18nPayload = JSON.stringify({
    statusFree: cp.statusFree,
    statusOne: cp.statusOne,
    statusMany: cp.statusMany,
    stampedToast: cp.stampedToast,
    redeemedToast: cp.redeemedToast,
    cooldownToast: cp.cooldownToast,
    nfcSub: cp.nfcSub,
    defaultOffer: cp.defaultOffer,
    rewardsCount: cp.rewardsCount,
    stampCounterBtn: cp.stampCounterBtn,
    redeemBtn: cp.redeemBtn,
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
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
<div class="wrap">
  <header class="top">
    <a class="brand" href="${urls.home}">Turkish Bar</a>
    <div class="top-links">
      <a class="pill-link" href="${urls.reviewPage}">NFC Hub</a>
      <a class="pill-link" href="${urls.other}" hreflang="${to.htmlLang}" lang="${to.htmlLang}">${esc(t.langSwitch.short)}</a>
    </div>
  </header>

  <main>
    <div class="hero-head">
      <h1>${esc(cp.h1)}</h1>
      <p>${esc(cp.lead)}</p>
    </div>

    <div id="toast" class="toast" role="status" aria-live="polite"></div>

    <section class="wallet-pass" aria-label="${esc(cp.h1)}">
      <div class="pass-header">
        <div class="pass-logo">
          <img src="/loyalty/assets/badge.png" alt="Turkish Bar Torino" width="38" height="38">
          <div class="pass-logo-text">
            <strong>TURKISH BAR</strong>
            <span>${esc(cp.eyebrow)}</span>
          </div>
        </div>
        <div class="pass-header-right">
          <small>${esc(cp.stampsLabel)}</small>
          <strong id="header-stamps">0 / 5</strong>
        </div>
      </div>

      <div class="pass-strip">
        <img id="pass-photo" src="/loyalty/assets/turkish-bar-night.jpg" alt="Turkish Bar Torino">
        <button type="button" class="photo-btn" id="btn-photo">${esc(cp.photoToggleBtn)}</button>
        <div class="stamp-bar">
          <div class="stamps" id="stamps-row"></div>
          <div class="stamp-label">
            <strong id="stamp-status-title"></strong>
            <span>${esc(cp.rewardRule)}</span>
          </div>
        </div>
      </div>

      <div class="pass-fields">
        <div class="field">
          <label>${esc(cp.offerLabel)}</label>
          <div class="val" id="pass-promo">${esc(cp.defaultOffer)}</div>
        </div>
        <div class="field-row">
          <div class="field">
            <label>${esc(cp.whereLabel)}</label>
            <div class="val">${esc(cfg.address.street)}, ${esc(cfg.address.city)}</div>
          </div>
          <div class="field">
            <label>${esc(cp.hoursLabel)}</label>
            <div class="val">${esc(hoursShort)}</div>
          </div>
        </div>
      </div>

      <div class="pass-nfc-footer">
        <div>
          <strong>${esc(cp.nfcTitle)}</strong>
          <small id="member-line">${esc(cp.nfcSub)} #TBT-0001</small>
        </div>
        <span class="nfc-pill">))) NFC</span>
      </div>
    </section>

    <div class="action-row">
      <button type="button" class="btn btn-gold" id="btn-counter">${esc(cp.stampCounterBtn)}</button>
    </div>

    <section class="box">
      <form class="name-form" id="name-form">
        <input id="member-name" type="text" maxlength="28" autocomplete="given-name" placeholder="${esc(cp.memberPlaceholder)}">
        <button type="submit">${esc(cp.saveNameBtn)}</button>
      </form>
      <div class="rewards-meta" id="rewards-meta" style="display:none"></div>
    </section>

    <div class="quick-grid">
      <a class="qbtn green" href="${urls.reviewPage}">${esc(cp.quickReview)}</a>
      <a class="qbtn" href="${urls.menu}">${esc(cp.quickMenu)}</a>
      <a class="qbtn" href="tel:${cfg.phoneHref}">${esc(cp.quickCall)}</a>
    </div>

    <section class="box">
      <h2>${esc(cp.howTitle)}</h2>
      <ol>
        ${cp.steps.map((s) => `<li>${esc(s)}</li>`).join("")}
      </ol>
    </section>

    <section class="box">
      <h2>${esc(cp.homeTipTitle)}</h2>
      <p>${esc(cp.homeTipText)}</p>
    </section>
  </main>

  <footer>
    <p>${esc(hoursSentence)}</p>
    <p>${esc(cfg.address.street)}, ${esc(cfg.address.postalCode)} ${esc(cfg.address.city)} · Parco Braccini</p>
    <p><a href="tel:${cfg.phoneHref}">${esc(cfg.phoneIntl)}</a> · <a href="${urls.home}">${esc(cp.back)}</a></p>
  </footer>
</div>

<div class="modal-bg" id="pin-modal" role="dialog" aria-modal="true" aria-labelledby="pin-title">
  <div class="modal">
    <h3 id="pin-title">${esc(cp.pinTitle)}</h3>
    <p>${esc(cp.pinHint)}</p>
    <input id="pin-input" class="pin-input" type="password" inputmode="numeric" maxlength="6" placeholder="${esc(cp.pinPlaceholder)}">
    <div id="pin-err" class="pin-err">${esc(cp.pinWrong)}</div>
    <div class="modal-btns">
      <button type="button" class="btn btn-gold" id="pin-add">${esc(cp.pinAdd)}</button>
      <button type="button" class="btn btn-green" id="pin-redeem" style="display:none">${esc(cp.pinRedeem)}</button>
      <button type="button" class="btn btn-ghost" id="pin-cancel">${esc(cp.pinCancel)}</button>
    </div>
  </div>
</div>

<script>
(function(){
  const TXT = ${i18nPayload};
  const STORE_KEY = "tbt_vip_card_v1";
  const COUNTER_PIN = "2026";
  const STAMP_TOKEN = "mimo21a";
  const COOLDOWN_MS = 45000;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.id === "string") return parsed;
      }
    } catch (e) {}
    const id = "TBT-" + String(1000 + Math.floor(Math.random() * 9000));
    return { id, name: "", stamps: 0, rewards: 0, offer: TXT.defaultOffer, lastStampAt: 0, photo: "night" };
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg, warn) {
    toastEl.textContent = msg;
    toastEl.className = "toast show" + (warn ? " warn" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.className = "toast"; }, 5500);
  }

  function render() {
    const row = document.getElementById("stamps-row");
    const header = document.getElementById("header-stamps");
    const title = document.getElementById("stamp-status-title");
    const counterBtn = document.getElementById("btn-counter");
    const redeemBtn = document.getElementById("pin-redeem");
    row.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const dot = document.createElement("div");
      dot.className = "stamp-dot";
      if (state.stamps >= 5) {
        dot.classList.add("free-ready");
        dot.textContent = "✓";
      } else if (i < state.stamps) {
        dot.classList.add("filled");
        dot.textContent = "✓";
      } else {
        dot.textContent = i === 4 ? "★" : String(i + 1);
      }
      row.appendChild(dot);
    }
    header.textContent = state.stamps >= 5 ? "FREE!" : state.stamps + " / 5";
    if (state.stamps >= 5) {
      title.textContent = TXT.statusFree;
      counterBtn.textContent = TXT.redeemBtn;
      counterBtn.className = "btn btn-green";
      redeemBtn.style.display = "inline-flex";
    } else {
      const left = 5 - state.stamps;
      title.textContent = left === 1 ? TXT.statusOne : TXT.statusMany.replace("{n}", String(left));
      counterBtn.textContent = TXT.stampCounterBtn;
      counterBtn.className = "btn btn-gold";
      redeemBtn.style.display = "none";
    }
    document.getElementById("pass-promo").textContent = state.offer || TXT.defaultOffer;
    const who = state.name ? state.name + " · #" + state.id : "#" + state.id;
    document.getElementById("member-line").textContent = TXT.nfcSub + " " + who;
    document.getElementById("member-name").value = state.name || "";
    document.getElementById("pass-photo").src = state.photo === "day"
      ? "/loyalty/assets/turkish-bar-day.jpg"
      : "/loyalty/assets/turkish-bar-night.jpg";
    const meta = document.getElementById("rewards-meta");
    if (state.rewards > 0) {
      meta.style.display = "block";
      meta.textContent = TXT.rewardsCount + ": " + state.rewards;
    } else {
      meta.style.display = "none";
    }
  }

  // Handle URL parameters: ?offer=... and ?stamp=1&k=mimo21a
  const params = new URLSearchParams(window.location.search);
  let dirtyUrl = false;
  if (params.get("offer")) {
    const cleanOffer = params.get("offer").trim().slice(0, 90);
    if (cleanOffer) {
      state.offer = cleanOffer;
      saveState();
      dirtyUrl = true;
    }
  }
  if (params.get("stamp") === "1" && params.get("k") === STAMP_TOKEN) {
    dirtyUrl = true;
    const now = Date.now();
    if (state.stamps >= 5) {
      showToast(TXT.statusFree, false);
    } else if (now - (state.lastStampAt || 0) < COOLDOWN_MS) {
      showToast(TXT.cooldownToast, true);
    } else {
      state.stamps = Math.min(5, state.stamps + 1);
      state.lastStampAt = now;
      saveState();
      showToast(state.stamps >= 5 ? TXT.statusFree : TXT.stampedToast, false);
    }
  }
  if (dirtyUrl && window.history && window.history.replaceState) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  document.getElementById("btn-photo").addEventListener("click", () => {
    state.photo = state.photo === "day" ? "night" : "day";
    saveState();
    render();
  });

  document.getElementById("name-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.name = document.getElementById("member-name").value.trim().slice(0, 28);
    saveState();
    render();
  });

  const modal = document.getElementById("pin-modal");
  const pinInput = document.getElementById("pin-input");
  const pinErr = document.getElementById("pin-err");

  function openModal() {
    pinInput.value = "";
    pinErr.classList.remove("show");
    modal.classList.add("open");
    setTimeout(() => pinInput.focus(), 50);
  }
  function closeModal() {
    modal.classList.remove("open");
  }

  document.getElementById("btn-counter").addEventListener("click", openModal);
  document.getElementById("pin-cancel").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  document.getElementById("pin-add").addEventListener("click", () => {
    if (pinInput.value.trim() !== COUNTER_PIN) {
      pinErr.classList.add("show");
      return;
    }
    state.stamps = state.stamps >= 5 ? 5 : state.stamps + 1;
    state.lastStampAt = Date.now();
    saveState();
    closeModal();
    render();
    showToast(state.stamps >= 5 ? TXT.statusFree : TXT.stampedToast, false);
  });

  document.getElementById("pin-redeem").addEventListener("click", () => {
    if (pinInput.value.trim() !== COUNTER_PIN) {
      pinErr.classList.add("show");
      return;
    }
    state.stamps = 0;
    state.rewards = (state.rewards || 0) + 1;
    saveState();
    closeModal();
    render();
    showToast(TXT.redeemedToast, false);
  });

  saveState();
  render();
})();
</script>
</body>
</html>
`;
}
