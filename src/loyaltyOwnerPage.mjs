// The Owner Loyalty & NFC Control Hub (/loyalty/):
// Built directly from the Turkish Bar Torino loyalty demo & asset kit, wired
// into live turkishbartorino.it URLs so the owner can:
// 1. Demo & test the Apple/Google Wallet pass, stamps, Telegram offer updates,
//    and Lock Screen iBeacon notifications
// 2. Copy live NFC URLs (Table 3-Button Hub, Counter Tap-to-Stamp, VIP Card)
//    and generate live offer links for customers
// 3. Preview & open the live 3-Button NFC Page (Green Review, Gold VIP Club,
//    Normal Menu)
// 4. Download the print-ready CR80 300 DPI physical NFC VIP cards & Wallet JSON

import { esc } from "./shell.mjs";
import { fontCss, fontPreload, DISPLAY, SANS } from "./pageKit.mjs";

const CSS = `
:root{--bg:#0b111b;--surface:#121b2b;--surface-2:#19253a;--gold:#f2c66d;--gold-soft:rgba(242,198,109,.16);--gold-border:rgba(242,198,109,.34);--cream:#f9f5ec;--muted:#9fb0c7;--ok:#33bd6c;--radius:22px}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:${SANS};background:radial-gradient(circle at 18% 0%,rgba(242,198,109,.12),transparent 38%),radial-gradient(circle at 85% 20%,rgba(35,155,86,.15),transparent 42%),var(--bg);color:var(--cream);min-height:100vh;line-height:1.45;padding:20px 16px 60px}
.container{max-width:1060px;margin:0 auto}
.topbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:24px;padding:14px 18px;background:rgba(18,27,43,.88);border:1px solid var(--gold-border);border-radius:18px;backdrop-filter:blur(10px)}
.brand{display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit}
.brand img{width:44px;height:44px;border-radius:50%;border:1.5px solid var(--gold)}
.brand h1{font-family:${DISPLAY};font-size:1.15rem;letter-spacing:.03em}
.brand p{font-size:.8rem;color:var(--gold)}
.tabs{display:flex;flex-wrap:wrap;gap:8px}
.tab-btn{border:1px solid var(--gold-border);background:transparent;color:var(--cream);padding:9px 14px;border-radius:999px;font-size:.86rem;font-weight:700;cursor:pointer;transition:.2s ease;font-family:${SANS}}
.tab-btn.active{background:var(--gold);color:#0e1521;border-color:var(--gold)}
.tab-btn:hover:not(.active){background:var(--gold-soft)}
.panel{display:none}
.panel.active{display:block}
.wallet-grid{display:grid;grid-template-columns:minmax(300px,390px) 1fr;gap:26px;align-items:start}
@media (max-width:820px){.wallet-grid{grid-template-columns:1fr}}
.wallet-pass{background:#0f1622;border-radius:26px;overflow:hidden;border:1.5px solid rgba(242,198,109,.4);box-shadow:0 28px 60px rgba(0,0,0,.55);max-width:390px;margin:0 auto}
.pass-header{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 12px}
.pass-logo{display:flex;align-items:center;gap:10px}
.pass-logo img{width:36px;height:36px;border-radius:50%}
.pass-logo-text strong{display:block;font-family:${DISPLAY};font-size:.92rem;letter-spacing:.03em}
.pass-logo-text span{font-size:.68rem;color:var(--gold);letter-spacing:.08em;font-weight:700}
.pass-header-right{text-align:right}
.pass-header-right small{display:block;font-size:.64rem;color:var(--gold);letter-spacing:.08em;font-weight:700}
.pass-header-right strong{font-size:1.15rem;color:var(--cream)}
.pass-strip{position:relative;width:100%;aspect-ratio:375/154;background:#090e17;overflow:hidden}
.pass-strip img{width:100%;height:100%;object-fit:cover;object-position:50% 10%;display:block;filter:contrast(1.06) saturate(1.1)}
.pass-strip::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(10,15,24,.12) 0%,rgba(10,15,24,.18) 45%,rgba(10,15,24,.88) 100%)}
.stamp-bar{position:absolute;left:12px;right:12px;bottom:10px;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-radius:999px;background:rgba(12,18,28,.82);border:1px solid rgba(242,198,109,.45);backdrop-filter:blur(6px)}
.stamps{display:flex;gap:7px}
.stamp-dot{width:30px;height:30px;border-radius:50%;border:1.5px solid rgba(242,198,109,.55);display:grid;place-items:center;font-size:.78rem;font-weight:700;color:var(--muted);background:rgba(255,255,255,.05);transition:transform .2s ease,background .2s ease}
.stamp-dot.filled{background:var(--gold);color:#0f1622;border-color:var(--gold);transform:scale(1.06)}
.stamp-dot.free-ready{background:var(--ok);border-color:var(--ok);color:#062111}
.stamp-label{text-align:right;font-size:.68rem;line-height:1.2}
.stamp-label strong{display:block;color:var(--gold);font-size:.75rem}
.pass-fields{padding:16px 18px 14px;display:grid;gap:14px}
.field label{display:block;font-size:.64rem;font-weight:700;letter-spacing:.09em;color:var(--gold);margin-bottom:3px}
.field .val{font-size:.96rem;color:var(--cream);font-weight:500}
.field-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pass-nfc-footer{margin:4px 18px 18px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.05);border:1px dashed rgba(242,198,109,.35);display:flex;align-items:center;justify-content:space-between;gap:12px}
.pass-nfc-footer small{color:var(--muted);font-size:.76rem;display:block}
.pass-nfc-footer strong{font-size:.85rem;color:var(--cream)}
.nfc-pill{padding:6px 11px;border-radius:999px;background:var(--gold-soft);border:1px solid var(--gold-border);color:var(--gold);font-size:.72rem;font-weight:700;white-space:nowrap}
.card-box{background:var(--surface);border:1px solid rgba(255,255,255,.09);border-radius:var(--radius);padding:20px;margin-bottom:18px}
.card-box h2{font-size:1.04rem;margin-bottom:6px;color:var(--gold)}
.card-box p.sub{font-size:.88rem;color:var(--muted);margin-bottom:14px}
.btn-row{display:flex;flex-wrap:wrap;gap:10px}
.btn{border:none;border-radius:12px;padding:11px 16px;font-size:.88rem;font-weight:700;cursor:pointer;transition:transform .12s ease,opacity .15s ease;text-decoration:none;display:inline-flex;align-items:center;gap:6px;font-family:${SANS}}
.btn:active{transform:scale(.98)}
.btn-gold{background:var(--gold);color:#0e1521}
.btn-green{background:linear-gradient(135deg,#33bd6c,#197841);color:#fff}
.btn-ghost{background:var(--surface-2);color:var(--cream);border:1px solid rgba(255,255,255,.14)}
.lock-alert{background:rgba(25,37,58,.92);border:1px solid rgba(242,198,109,.4);border-radius:20px;padding:14px 16px;display:flex;align-items:center;gap:13px;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.lock-alert img{width:44px;height:44px;border-radius:11px;flex-shrink:0}
.lock-alert .meta{display:flex;justify-content:space-between;font-size:.74rem;color:var(--muted);margin-bottom:2px}
.lock-alert .msg{font-size:.9rem;color:var(--cream)}
.tg-input{width:100%;background:#0c1320;border:1px solid rgba(255,255,255,.16);border-radius:12px;color:var(--cream);padding:12px 14px;font-size:.92rem;margin-bottom:10px;font-family:${SANS}}
.tg-input:focus{outline:2px solid var(--gold);border-color:transparent}
.url-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
.url-code{flex:1;min-width:220px;background:#0b111b;border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:10px 12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.82rem;color:#dce6f4;overflow-x:auto;white-space:nowrap}
.pin-badge{display:inline-flex;align-items:center;gap:8px;background:var(--gold-soft);border:1px solid var(--gold-border);color:var(--gold);padding:8px 14px;border-radius:12px;font-weight:700;font-size:1.05rem;letter-spacing:.12em}
.nfc-phone-frame{max-width:430px;margin:0 auto;background:#161816;border-radius:34px;border:2px solid rgba(242,198,109,.35);overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.55)}
.nfc-hero{position:relative;height:215px;overflow:hidden}
.nfc-hero img{width:100%;height:100%;object-fit:cover;object-position:50% 10%}
.nfc-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(10,16,26,.15),rgba(22,24,22,.97))}
.nfc-hero-content{position:absolute;left:20px;right:20px;bottom:14px;z-index:2}
.nfc-hero-content h2{font-family:${DISPLAY};font-size:1.6rem;line-height:1.15}
.nfc-hero-content p{color:var(--gold);font-size:.92rem;margin-top:4px;font-weight:600}
.lang-toggle{position:absolute;top:14px;right:14px;z-index:3;background:rgba(15,22,34,.82);border:1px solid var(--gold-border);color:var(--cream);border-radius:999px;padding:6px 12px;font-size:.8rem;font-weight:700;cursor:pointer}
.nfc-buttons{padding:16px 16px 22px;display:grid;gap:12px}
.big-cta{display:flex;align-items:center;gap:14px;text-decoration:none;padding:16px 16px;border-radius:18px;border:1.5px solid rgba(247,243,235,.2);background:rgba(247,243,235,.06);color:#f7f3eb;transition:transform .15s ease,border-color .15s ease}
.big-cta:hover{transform:translateY(-2px)}
.big-cta.green{background:linear-gradient(135deg,#33bd6c 0%,#229954 55%,#197841 100%);color:#ffffff;border-color:transparent;box-shadow:0 10px 26px -8px rgba(42,175,98,.6)}
.big-cta.gold{background:linear-gradient(135deg,#ffd27f 0%,#f2a93b 55%,#e8902a 100%);color:#161816;border-color:transparent;box-shadow:0 12px 30px -8px rgba(242,169,59,.65)}
.big-cta .ico{font-size:1.55rem;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;flex-shrink:0;background:rgba(0,0,0,.22)}
.big-cta.gold .ico{background:#161816;color:#ffc266}
.big-cta strong{display:block;font-size:1.08rem;line-height:1.2}
.big-cta span{display:block;font-size:.84rem;opacity:.88;margin-top:2px}
.nfc-footer{text-align:center;padding:0 18px 20px;font-size:.83rem;color:var(--muted)}
.print-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:22px}
.print-card-wrap{background:var(--surface);border:1px solid rgba(255,255,255,.1);border-radius:var(--radius);padding:18px}
.print-card-wrap img{width:100%;border-radius:14px;display:block;box-shadow:0 14px 32px rgba(0,0,0,.45);margin-bottom:14px}
.print-card-wrap h3{font-size:1rem;margin-bottom:4px;color:var(--gold)}
.print-card-wrap p{font-size:.85rem;color:var(--muted);margin-bottom:12px}
.dl-link{display:inline-block;text-decoration:none;background:var(--gold);color:#0f1622;font-weight:700;font-size:.85rem;padding:9px 14px;border-radius:10px;margin-right:8px;margin-bottom:8px}
.dl-link.ghost{background:var(--surface-2);color:var(--cream);border:1px solid rgba(255,255,255,.15)}
.counter-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px}
.copied-hint{font-size:.8rem;color:#8ff2b4;margin-left:6px;display:none}
.copied-hint.show{display:inline}
`;

/**
 * ctx: { cfg, fonts, urls: { site, home, nfc, club, menu, review, ogImage }, hoursShort }
 */
export function renderLoyaltyOwnerPage(ctx) {
  const { cfg, fonts, urls, hoursShort } = ctx;
  const stampUrl = `${urls.site}/club/?stamp=1&k=mimo21a`;
  const nfcUrl = `${urls.site}/recensione/`;
  const clubUrl = `${urls.site}/club/`;

  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Turkish Bar Torino | Owner Loyalty &amp; NFC Hub</title>
<meta name="description" content="Pannello titolare Turkish Bar Torino: Fidelity Card Club VIP, link NFC da banco, anteprima 3-Button NFC Page e file di stampa CR80.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0b111b">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${fontPreload(fonts)}
<style>${(fontCss(fonts) + CSS).replace(/\n/g, "")}</style>
</head>
<body>
<div class="container">
  <header class="topbar">
    <a class="brand" href="${urls.home}">
      <img src="/loyalty/assets/badge.png" alt="Turkish Bar Torino" width="44" height="44">
      <div>
        <h1>TURKISH BAR TORINO</h1>
        <p>Owner Hub · Loyalty Card · iBeacon · NFC</p>
      </div>
    </a>
    <nav class="tabs" aria-label="Sezioni">
      <button type="button" class="tab-btn active" data-tab="wallet">Wallet &amp; iBeacon Demo</button>
      <button type="button" class="tab-btn" data-tab="counter">Bancone &amp; Link NFC</button>
      <button type="button" class="tab-btn" data-tab="nfc">3-Button NFC Page</button>
      <button type="button" class="tab-btn" data-tab="print">Card NFC &amp; Wallet Kit</button>
    </nav>
  </header>

  <!-- TAB 1: Interactive Wallet Pass & Telegram AI Offer Simulator -->
  <section id="tab-wallet" class="panel active">
    <div class="wallet-grid">
      <div>
        <div class="wallet-pass">
          <div class="pass-header">
            <div class="pass-logo">
              <img src="/loyalty/assets/badge.png" alt="TB" width="36" height="36">
              <div class="pass-logo-text">
                <strong>TURKISH BAR</strong>
                <span>TORINO · VIP CLUB</span>
              </div>
            </div>
            <div class="pass-header-right">
              <small>TIMBRI</small>
              <strong id="header-stamps">3 / 5</strong>
            </div>
          </div>

          <div class="pass-strip">
            <img id="pass-photo" src="/loyalty/assets/turkish-bar-night.jpg" alt="Turkish Bar Torino di sera">
            <div class="stamp-bar">
              <div class="stamps" id="stamps-row"></div>
              <div class="stamp-label">
                <strong id="stamp-status-title">Mancano 2 drink</strong>
                <span>6° drink gratis</span>
              </div>
            </div>
          </div>

          <div class="pass-fields">
            <div class="field">
              <label>OFFERTA DI OGGI</label>
              <div class="val" id="pass-promo">Spritz 5 € · Aperitivo sotto le lucine</div>
            </div>
            <div class="field-row">
              <div class="field">
                <label>DOVE SIAMO</label>
                <div class="val">${esc(cfg.address.street)}, ${esc(cfg.address.city)}</div>
              </div>
              <div class="field">
                <label>ORARI</label>
                <div class="val">${esc(hoursShort)}</div>
              </div>
            </div>
          </div>

          <div class="pass-nfc-footer">
            <div>
              <strong>NFC Tap-to-Stamp Attivo</strong>
              <small>Avvicina il telefono al banco · Socio #0001</small>
            </div>
            <span class="nfc-pill">))) NFC</span>
          </div>
        </div>
      </div>

      <div>
        <div class="card-box">
          <h2>1. Simula NFC Tap-to-Stamp (Demo per ${esc(cfg.hostName)})</h2>
          <p class="sub">Mostra in tempo reale come si aggiorna la VIP Card del cliente a ogni drink al bancone:</p>
          <div class="btn-row">
            <button type="button" class="btn btn-gold" id="btn-add-stamp">+1 Timbro Drink</button>
            <button type="button" class="btn btn-ghost" id="btn-reset-stamp">Azzera (0/5)</button>
            <button type="button" class="btn btn-ghost" id="btn-toggle-photo">Cambia foto: Sera / Giorno</button>
            <a class="btn btn-ghost" href="${urls.club}" target="_blank" rel="noopener">Apri VIP Card Cliente</a>
          </div>
        </div>

        <div class="card-box">
          <h2>2. Aggiorna Offerta del Giorno &amp; Link Condivisibile</h2>
          <p class="sub">Scrivi l'offerta del giorno (es. <em>"Stasera 2x1 Spritz fino alle 20 e stuzzichini"</em>) per aggiornare la card e creare subito un link offerta:</p>
          <input id="tg-message" class="tg-input" type="text" placeholder="Es: Stasera 2x1 Spritz fino alle 20 e patatine gratis...">
          <div class="btn-row">
            <button type="button" class="btn btn-gold" id="btn-tg-send">Pubblica su Card &amp; iBeacon</button>
            <button type="button" class="btn btn-ghost" id="btn-tg-preset1">Preset: Aperitivo</button>
            <button type="button" class="btn btn-ghost" id="btn-tg-preset2">Preset: Tè Turco</button>
            <button type="button" class="btn btn-green" id="btn-copy-offer">Copia Link Offerta</button>
          </div>
        </div>

        <div class="card-box">
          <h2>3. Anteprima Notifica Lock Screen (iBeacon)</h2>
          <p class="sub">Attivata quando i soci VIP passano vicino a ${esc(cfg.address.street)}:</p>
          <div class="lock-alert">
            <img src="/loyalty/assets/badge.png" alt="Turkish Bar" width="44" height="44">
            <div style="flex:1">
              <div class="meta">
                <strong>TURKISH BAR TORINO</strong>
                <span>Vicino a te · ora</span>
              </div>
              <div class="msg" id="lock-msg">
                Sei vicino a Turkish Bar! Spritz 5 € · Aperitivo sotto le lucine: ti mancano 2 timbri per un drink gratis!
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- TAB 2: Live Counter Operations & NFC Links -->
  <section id="tab-counter" class="panel">
    <div class="counter-grid">
      <div class="card-box">
        <h2>Link NFC Tavoli (3-Button Page)</h2>
        <p class="sub">Questa è la pagina già collegata agli NFC dei tavoli: Recensione Google (Verde), Club VIP (Oro) e Menu (Normale).</p>
        <div class="url-row">
          <div class="url-code" id="url-nfc">${esc(nfcUrl)}</div>
          <button type="button" class="btn btn-gold" data-copy="url-nfc">Copia</button>
          <a class="btn btn-ghost" href="${urls.nfc}" target="_blank" rel="noopener">Apri</a>
        </div>
      </div>

      <div class="card-box">
        <h2>Link NFC Timbro al Bancone (Tap-to-Stamp)</h2>
        <p class="sub">Scrivi questo link su un tag NFC dietro al bancone: quando il cliente appoggia il telefono prende subito +1 timbro (con blocco anti-doppio tap).</p>
        <div class="url-row">
          <div class="url-code" id="url-stamp">${esc(stampUrl)}</div>
          <button type="button" class="btn btn-gold" data-copy="url-stamp">Copia</button>
          <a class="btn btn-green" href="${esc(stampUrl)}" target="_blank" rel="noopener">Testa +1 Timbro</a>
        </div>
      </div>

      <div class="card-box">
        <h2>PIN Bancone (Timbro Manuale &amp; Riscatto 6° Drink)</h2>
        <p class="sub">Quando un cliente apre la sua Card VIP al bancone, tocca «Timbra al bancone» o «Riscatta 6° Drink Gratis» e inserisci questo PIN:</p>
        <div style="margin-bottom:14px">
          <span class="pin-badge">PIN: 2026</span>
        </div>
        <p class="sub" style="margin-bottom:0">Link diretto alla VIP Card del cliente:</p>
        <div class="url-row">
          <div class="url-code" id="url-club">${esc(clubUrl)}</div>
          <button type="button" class="btn btn-ghost" data-copy="url-club">Copia</button>
          <a class="btn btn-ghost" href="${urls.club}" target="_blank" rel="noopener">Apri</a>
        </div>
      </div>
    </div>
  </section>

  <!-- TAB 3: 3-Button NFC Page Live Preview (Green Review, Gold VIP Club, Normal Menu) -->
  <section id="tab-nfc" class="panel">
    <div style="text-align:center;margin-bottom:16px">
      <a class="btn btn-gold" href="${urls.nfc}" target="_blank" rel="noopener">Apri la pagina NFC live (${esc(nfcUrl)})</a>
    </div>
    <div class="nfc-phone-frame">
      <div class="nfc-hero">
        <button type="button" class="lang-toggle" id="btn-lang">EN / IT</button>
        <img src="/loyalty/assets/turkish-bar-night.jpg" alt="Turkish Bar Torino">
        <div class="nfc-hero-content">
          <h2>Turkish Bar Torino</h2>
          <p id="nfc-sub">${esc(cfg.address.street)} · Parco Braccini</p>
        </div>
      </div>

      <div class="nfc-buttons">
        <a class="big-cta green" href="${esc(urls.review)}" target="_blank" rel="noopener">
          <span class="ico">★</span>
          <div>
            <strong id="cta-rev-title">Scrivi una recensione su Google</strong>
            <span id="cta-rev-sub">Si apre Google Maps</span>
          </div>
        </a>

        <a class="big-cta gold" href="${urls.club}">
          <span class="ico">♛</span>
          <div>
            <strong id="cta-club-title">Entra nel Club VIP</strong>
            <span id="cta-club-sub">Gratis · 5 drink = 1 gratis + offerte di oggi</span>
          </div>
        </a>

        <a class="big-cta" href="${urls.menu}">
          <span class="ico">☰</span>
          <div>
            <strong id="cta-menu-title">Guarda il menu e i prezzi</strong>
            <span id="cta-menu-sub">Caffè, tè turco, cocktail e toast</span>
          </div>
        </a>
      </div>

      <div class="nfc-footer" id="nfc-footer">
        ${esc(hoursShort)} · ${esc(cfg.phoneIntl)}
      </div>
    </div>
  </section>

  <!-- TAB 4: Print-Ready Physical NFC Card & Apple/Google Wallet Assets -->
  <section id="tab-print" class="panel">
    <div class="print-grid">
      <div class="print-card-wrap">
        <img src="/loyalty/print-card/turkish-bar-nfc-front.png" alt="Fronte NFC VIP Card Turkish Bar Torino">
        <h3>Fronte Card NFC (CR80 · 300 DPI)</h3>
        <p>Foto reale del chiosco illuminato di sera con logo, simbolo contactless NFC e premio 5+1.</p>
        <a class="dl-link" href="/loyalty/print-card/turkish-bar-nfc-front.png" download>Scarica Fronte PNG</a>
      </div>

      <div class="print-card-wrap">
        <img src="/loyalty/print-card/turkish-bar-nfc-back.png" alt="Retro NFC VIP Card Turkish Bar Torino">
        <h3>Retro Card NFC (CR80 · 300 DPI)</h3>
        <p>Area "Tocca qui con il telefono" ad alto contrasto, 3 passaggi chiari e indirizzo Parco Braccini.</p>
        <a class="dl-link" href="/loyalty/print-card/turkish-bar-nfc-back.png" download>Scarica Retro PNG</a>
      </div>
    </div>

    <div class="card-box" style="margin-top:22px">
      <h2>Apple Wallet &amp; Google Wallet Asset Kit</h2>
      <p class="sub">Tutti gli asset ufficiali pronti per firmare il pass nativo (.pkpass / Google Wallet API):</p>
      <div>
        <a class="dl-link" href="/loyalty/wallet-assets/pass.json" target="_blank" rel="noopener">Apple pass.json</a>
        <a class="dl-link" href="/loyalty/wallet-assets/google-wallet-class.json" target="_blank" rel="noopener">Google Wallet JSON</a>
        <a class="dl-link ghost" href="/loyalty/wallet-assets/hero-google-wallet.png" download>Hero Google Wallet PNG</a>
        <a class="dl-link ghost" href="/loyalty/wallet-assets/logo-google-wallet.png" download>Logo Badge PNG</a>
        <a class="dl-link ghost" href="/loyalty/wallet-assets/strip@3x.png" download>Apple Strip @3x PNG</a>
      </div>
    </div>
  </section>
</div>

<script>
(function(){
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    });
  });

  let stamps = 3;
  let isNight = true;
  let currentPromo = "Spritz 5 € · Aperitivo sotto le lucine";
  const clubBase = ${JSON.stringify(clubUrl)};

  function renderStamps() {
    const row = document.getElementById("stamps-row");
    const header = document.getElementById("header-stamps");
    const title = document.getElementById("stamp-status-title");
    row.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const dot = document.createElement("div");
      dot.className = "stamp-dot";
      if (stamps >= 5) {
        dot.classList.add("free-ready");
        dot.textContent = "✓";
      } else if (i < stamps) {
        dot.classList.add("filled");
        dot.textContent = "✓";
      } else {
        dot.textContent = i === 4 ? "★" : String(i + 1);
      }
      row.appendChild(dot);
    }
    header.textContent = stamps >= 5 ? "FREE!" : stamps + " / 5";
    if (stamps >= 5) {
      title.textContent = "DRINK GRATIS PRONTO!";
    } else {
      const left = 5 - stamps;
      title.textContent = left === 1 ? "Manca solo 1 drink!" : "Mancano " + left + " drink";
    }
    updateLockAlert();
  }

  function updateLockAlert() {
    const left = Math.max(0, 5 - stamps);
    const tail = left === 0
      ? "Il tuo drink GRATIS è pronto al banco!"
      : left === 1
        ? "Ti manca solo 1 timbro per un drink gratis!"
        : "Ti mancano " + left + " timbri per un drink gratis!";
    document.getElementById("lock-msg").textContent =
      "Sei vicino a Turkish Bar! " + currentPromo + ": " + tail;
  }

  document.getElementById("btn-add-stamp").addEventListener("click", () => {
    stamps = stamps >= 5 ? 0 : stamps + 1;
    renderStamps();
  });

  document.getElementById("btn-reset-stamp").addEventListener("click", () => {
    stamps = 0;
    renderStamps();
  });

  document.getElementById("btn-toggle-photo").addEventListener("click", () => {
    isNight = !isNight;
    document.getElementById("pass-photo").src = isNight
      ? "/loyalty/assets/turkish-bar-night.jpg"
      : "/loyalty/assets/turkish-bar-day.jpg";
  });

  function polishPromo(raw) {
    const clean = raw.trim();
    if (!clean) return currentPromo;
    const cap = clean.charAt(0).toUpperCase() + clean.slice(1);
    return cap.length > 72 ? cap.slice(0, 69) + "..." : cap;
  }

  document.getElementById("btn-tg-send").addEventListener("click", () => {
    const input = document.getElementById("tg-message");
    if (!input.value.trim()) return;
    currentPromo = polishPromo(input.value);
    document.getElementById("pass-promo").textContent = currentPromo;
    updateLockAlert();
  });

  document.getElementById("btn-tg-preset1").addEventListener("click", () => {
    currentPromo = "Aperitivo 17-21: 2x1 Spritz e stuzzichini al tavolo!";
    document.getElementById("pass-promo").textContent = currentPromo;
    document.getElementById("tg-message").value = currentPromo;
    updateLockAlert();
  });

  document.getElementById("btn-tg-preset2").addEventListener("click", () => {
    currentPromo = "Pomeriggio al parco: Tè turco caldo + biscotti 3 €!";
    document.getElementById("pass-promo").textContent = currentPromo;
    document.getElementById("tg-message").value = currentPromo;
    updateLockAlert();
  });

  document.getElementById("btn-copy-offer").addEventListener("click", function() {
    const offerLink = clubBase + "?offer=" + encodeURIComponent(currentPromo);
    const btn = this;
    navigator.clipboard && navigator.clipboard.writeText(offerLink).then(() => {
      const prev = btn.textContent;
      btn.textContent = "Link Offerta Copiato!";
      setTimeout(() => { btn.textContent = prev; }, 2200);
    });
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const txt = document.getElementById(btn.dataset.copy).textContent.trim();
      navigator.clipboard && navigator.clipboard.writeText(txt).then(() => {
        const prev = btn.textContent;
        btn.textContent = "Copiato!";
        setTimeout(() => { btn.textContent = prev; }, 1800);
      });
    });
  });

  let lang = "it";
  const copy = {
    it: {
      sub: ${JSON.stringify(`${cfg.address.street} · Parco Braccini`)},
      revTitle: "Scrivi una recensione su Google",
      revSub: "Si apre Google Maps",
      clubTitle: "Entra nel Club VIP",
      clubSub: "Gratis · 5 drink = 1 gratis + offerte di oggi",
      menuTitle: "Guarda il menu e i prezzi",
      menuSub: "Caffè, tè turco, cocktail e toast",
      footer: ${JSON.stringify(`${hoursShort} · ${cfg.phoneIntl}`)},
    },
    en: {
      sub: ${JSON.stringify(`${cfg.address.street} · Parco Braccini, Turin`)},
      revTitle: "Write a Google review",
      revSub: "Opens Google Maps",
      clubTitle: "Join the VIP Club",
      clubSub: "Free · 5 drinks = 1 free + today's offers",
      menuTitle: "See the menu and prices",
      menuSub: "Coffee, Turkish tea, cocktails and toasties",
      footer: ${JSON.stringify(`Open every day 8am to 10pm · ${cfg.phoneIntl}`)},
    },
  };

  document.getElementById("btn-lang").addEventListener("click", () => {
    lang = lang === "it" ? "en" : "it";
    const c = copy[lang];
    document.getElementById("nfc-sub").textContent = c.sub;
    document.getElementById("cta-rev-title").textContent = c.revTitle;
    document.getElementById("cta-rev-sub").textContent = c.revSub;
    document.getElementById("cta-club-title").textContent = c.clubTitle;
    document.getElementById("cta-club-sub").textContent = c.clubSub;
    document.getElementById("cta-menu-title").textContent = c.menuTitle;
    document.getElementById("cta-menu-sub").textContent = c.menuSub;
    document.getElementById("nfc-footer").textContent = c.footer;
  });

  renderStamps();
})();
</script>
</body>
</html>
`;
}
