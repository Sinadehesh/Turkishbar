// The owner's page for the loyalty card (/loyalty/, not listed anywhere and
// not indexed): how to link the counter phone, publish today's offer, which
// links go on NFC cards and QR codes, the print files, and the wallet setup.
//
// This page is public to anyone who knows the address, so it must never hold
// a PIN, a key or a link that adds stamps. Linking a phone needs a number
// that only the owner's robot chat gives out.

import { esc } from "./shell.mjs";
import { fontCss, fontPreload, DISPLAY, SANS } from "./pageKit.mjs";

const CSS = `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;color-scheme:dark}
body{margin:0;background:#0b111b;color:#f9f5ec;font:1.06rem/1.55 ${SANS}}
a{color:#f2c66d}
:focus-visible{outline:3px solid #fff;outline-offset:3px}
main{max-width:46rem;margin:0 auto;padding:18px 18px 48px}
.brand{font:700 1.15rem/1 ${DISPLAY};text-decoration:none;display:inline-block;padding:12px 0}
h1{margin:10px 0 8px;font:600 clamp(1.7rem,7vw,2.3rem)/1.1 ${DISPLAY}}
h2{margin:0 0 8px;font:600 1.35rem/1.2 ${DISPLAY}}
p{margin:0 0 12px}
.soft{color:#bcc7d6}
section{margin:18px 0 0;padding:18px;border-radius:18px;background:#121b2b}
ol{margin:0 0 14px;padding-left:1.3em}li{margin:0 0 8px}
code{padding:2px 7px;border-radius:6px;background:#22304a;font:600 .95em ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}
.btn{display:inline-flex;align-items:center;min-height:48px;padding:8px 18px;border:0;border-radius:14px;background:#f2c66d;color:#0f1622;font:800 1rem ${SANS};text-decoration:none;cursor:pointer}
.link{display:grid;gap:8px;margin:0 0 16px}.link p{margin:0}.link .btn{justify-self:start}
.prints{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:14px}
.prints img{display:block;width:100%;height:auto;border-radius:12px;margin:0 0 6px}
`;

/** ctx: { cfg, fonts, urls: { site, home, ... } } */
export function renderLoyaltyOwnerPage(ctx) {
  const { cfg, fonts, urls } = ctx;
  const server = new URL(cfg.clubApi).origin;
  const copyable = (title, url) => `<div class="link"><p><strong>${esc(title)}</strong><br><code>${esc(url)}</code></p><button type="button" class="btn" data-copy="${esc(url)}">Copia il link</button></div>`;
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Card fedeltà: guida per il bar | Turkish Bar Torino</title>
<meta name="description" content="Guida per il personale del Turkish Bar: timbri, offerte, link NFC e file di stampa della card fedeltà.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0b111b">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${fontPreload(fonts)}
<style>${(fontCss(fonts) + CSS).replace(/\n/g, "")}</style>
</head>
<body>
<main>
<a class="brand" href="${urls.home}">Turkish Bar</a>
<h1>Card fedeltà: guida per il bar</h1>
<p class="soft">Per chi lavora al banco. I clienti usano la pagina <a href="/club/">Club VIP</a>.</p>

<section>
<h2>1. Collega il telefono del banco</h2>
<ol>
<li>Scrivi <code>BANCO</code> al robot Telegram del bar: risponde con un numero di 6 cifre.</li>
<li>Sul telefono del banco apri Safari o Chrome e vai su <code>${esc(urls.site.replace("https://", ""))}/banco</code></li>
<li>Scrivi il numero e tocca «Collega questo telefono». Si fa una volta sola.</li>
</ol>
<p>Per scollegare tutti i telefoni scrivi <code>BANCO STOP</code>.</p>
<a class="btn" href="${urls.site}/banco/">Apri la pagina del banco</a>
</section>

<section>
<h2>2. Dai un timbro</h2>
<ol>
<li>Inquadra il QR del cliente con la fotocamera del telefono collegato.</li>
<li>Tocca «+1 timbro». Se hai sbagliato, tocca «Annulla» entro 15 minuti.</li>
<li>Con 5 timbri compare «Dai il drink gratis»: toccalo quando servi il drink.</li>
</ol>
</section>

<section>
<h2>3. Metti l'offerta di oggi sulle card</h2>
<p>Scrivi al robot, per esempio: <code>OFFERTA Spritz a 4 € dalle 18 alle 20</code>. Ti fa vedere l'anteprima: rispondi SÌ e l'offerta resta sulle card fino a mezzanotte. Per toglierla prima scrivi <code>OFFERTA STOP</code>. Al massimo 3 al giorno.</p>
</section>

<section>
<h2>4. Link per NFC e codici QR</h2>
${copyable("Tavoli: recensione, card e menu", `${urls.site}/recensione/`)}
${copyable("Card NFC da dare ai clienti: apre la loro card", `${urls.site}/club/`)}
<p class="soft">Il vecchio link che aggiungeva i timbri da solo non funziona più: chiunque poteva usarlo. Se l'avevi scritto su un'etichetta NFC, sostituiscilo con uno di questi.</p>
</section>

<section>
<h2>5. Card da stampare</h2>
<div class="prints">
<div><img src="/loyalty/print-card/turkish-bar-nfc-front.png" width="1011" height="638" alt="Fronte della card stampata" loading="lazy"><a href="/loyalty/print-card/turkish-bar-nfc-front.png" download>Scarica il fronte</a></div>
<div><img src="/loyalty/print-card/turkish-bar-nfc-back.png" width="1011" height="638" alt="Retro della card stampata" loading="lazy"><a href="/loyalty/print-card/turkish-bar-nfc-back.png" download>Scarica il retro</a></div>
</div>
</section>

<section>
<h2>6. Google Wallet e Apple Wallet</h2>
<p>Lo stato dei due Wallet è in fondo alla pagina del banco. Prima di mostrarli a tutti si provano da qui: <a href="/club/?prova=1">card di prova</a>.</p>
<p>Per preparare i file di Apple: <a href="${server}/club/setup/">pagina di preparazione</a> (da computer).</p>
</section>
</main>
<script>
document.querySelectorAll("[data-copy]").forEach(function (b) {
  b.onclick = function () {
    navigator.clipboard.writeText(b.dataset.copy).then(function () { b.textContent = "Copiato"; }, function () { b.textContent = "Tieni premuto il link per copiarlo"; });
  };
});
</script>
</body>
</html>
`;
}
