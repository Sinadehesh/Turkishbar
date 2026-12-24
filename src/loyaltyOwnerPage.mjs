// The owner's page for the loyalty card (/loyalty/, not listed anywhere and
// not indexed): the admin NFC card, how to stamp, today's offer, which link
// goes on the customers' NFC tags, the print files, and the wallet setup.
//
// This page is public to anyone who knows the address, so it must never hold
// a PIN, a key or a link that adds stamps. The secret link for the admin NFC
// card comes only from the owner's robot chat.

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
  const server = cfg.clubServer;
  const copyable = (title, url) => `<div class="link"><p><strong>${esc(title)}</strong><br><code>${esc(url)}</code></p><button type="button" class="btn" data-copy="${esc(url)}">Copia il link</button></div>`;
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tessera fedeltà: guida per il bar | Turkish Bar Torino</title>
<meta name="description" content="Guida per il personale del Turkish Bar: timbri, offerte, link NFC e file di stampa della tessera fedeltà.">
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
<h1>Tessera fedeltà: guida per il bar</h1>
<p class="soft">Per chi lavora al banco. I clienti usano la pagina <a href="/club/">Club VIP</a>.</p>

<section>
<h2>1. Prepara la card NFC del banco</h2>
<ol>
<li>Scrivi <code>BANCO</code> al robot Telegram del bar: risponde con un link segreto. Copialo.</li>
<li>Apri l'app gratis NFC Tools e scegli Scrivi, poi Aggiungi un record, poi URL. Incolla il link.</li>
<li>Tocca Scrivi e appoggia una card NFC vuota sul retro del telefono.</li>
</ol>
<p>Tieni questa card dietro il banco: chi ce l'ha può aggiungere timbri. Se la perdi, scrivi <code>BANCO STOP</code>: smette subito di funzionare. Poi scrivi <code>BANCO</code> per avere un link nuovo.</p>
<p class="soft">Quando un telefono usa la card per la prima volta, il robot ti avvisa.</p>
</section>

<section>
<h2>2. Aggiungi un timbro</h2>
<ol>
<li>Il cliente tocca «Chiedi il timbro» sul suo telefono.</li>
<li>Tu appoggi il tuo telefono sulla card NFC del banco: il timbro si aggiunge da solo.</li>
<li>Se i clienti in attesa sono due o più, scegli quello giusto: il numero della tessera è scritto sul telefono di ognuno.</li>
<li>Con 5 timbri compare «Dai la bevanda gratis»: toccalo quando la servi. Il cliente può scegliere qualsiasi bevanda, anche un cocktail.</li>
</ol>
<p>Hai sbagliato? Tocca «Annulla» entro 15 minuti.</p>
<p>Se il telefono del cliente non riesce a chiedere il timbro, inquadra il suo QR con la fotocamera e tocca «+1 timbro». Funziona per un giorno da quando hai usato la card del banco.</p>
</section>

<section>
<h2>3. Metti l'offerta di oggi sulle tessere</h2>
<p>Scrivi al robot, per esempio: <code>OFFERTA Spritz a 4 € dalle 18 alle 20</code>. Ti fa vedere l'anteprima: rispondi SÌ e l'offerta resta sulle tessere fino a mezzanotte. Per toglierla prima, scrivi <code>OFFERTA STOP</code>. Al massimo 3 al giorno.</p>
</section>

<section>
<h2>4. Link per gli NFC dei clienti</h2>
${copyable("Tavoli e banco: recensione, Club VIP e menu", `${urls.site}/recensione/`)}
<p class="soft">Lo stesso link va su tutti gli NFC e i codici QR per i clienti. Il vecchio link che aggiungeva i timbri da solo non funziona più: se è ancora su un'etichetta NFC, sostituiscilo con questo.</p>
</section>

<section>
<h2>5. Tessere da stampare</h2>
<div class="prints">
<div><img src="/loyalty/print-card/turkish-bar-nfc-front.png" width="1011" height="638" alt="Fronte della tessera stampata" loading="lazy"><a href="/loyalty/print-card/turkish-bar-nfc-front.png" download>Scarica il fronte</a></div>
<div><img src="/loyalty/print-card/turkish-bar-nfc-back.png" width="1011" height="638" alt="Retro della tessera stampata" loading="lazy"><a href="/loyalty/print-card/turkish-bar-nfc-back.png" download>Scarica il retro</a></div>
</div>
</section>

<section>
<h2>6. Google Wallet e Apple Wallet</h2>
<p>Lo stato dei due Wallet è in fondo alla pagina che si apre con la card del banco. Prima di attivarli per tutti, provali da qui: <a href="/club/?prova=1">tessera di prova</a>.</p>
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
