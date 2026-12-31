// The tap page (/recensione/ and /en/review/): what opens when a customer taps
// the NFC tag or scans the QR code on the table. From top to bottom:
//   photo and logo  the bar's own photo, by day or by night
//   the VIP card    "Entra nel Club VIP"; once they have a card, their stamps
//                   and "Chiedi il timbro", without leaving the page
//   a review        on Google, the same ask for everyone (no review gating)
//   the menu        opens the menu page
//   a suggestion    an anonymous message to the bar's robot chat
//   a game          Gem Jar, the owner's own game, to play while waiting
//
// The game opens from its own address on GitHub Pages (repository
// Sinadehesh/Happy-Fruit-merge), so a new version appears here by itself.
// Do not pass it through this site: it is about 100 files, and many phones on
// the bar's Wi-Fi asking for them at once can make Vercel block the whole page.
// It loads only when someone opens it.
//
// The card, the suggestion and the game open as sheets that slide up from the bottom.
// Everything fits on the first screen of small phones. Without JavaScript the
// buttons are still links: the VIP button then opens /club/?add=1.
//
// The falling snow (December to February) and warm lights (rest of the year)
// are decoration: hidden from screen readers, off for people who ask for less
// motion, and never in the way of a tap.

import { esc } from "./shell.mjs";
import { fontCss, fontPreload, DISPLAY, SANS } from "./pageKit.mjs";
import { clubCore } from "./clubCore.mjs";

const css = (photos) => `
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;background:#1c3626}
body{position:relative;margin:0;min-height:100svh;background:radial-gradient(120% 60% at 85% 0,rgba(242,169,59,.28),transparent 60%),linear-gradient(#234430,#162a1e);color:#f7f3eb;font:1rem/1.4 ${SANS};overflow-x:hidden}
a{color:inherit}
button{font:inherit;color:inherit;cursor:pointer}
p{margin:0}
[hidden]{display:none!important}
:focus-visible{outline:3px solid #ffc266;outline-offset:3px}
.page{position:relative;max-width:30rem;margin:0 auto}
.cover{height:clamp(64px,20svh,210px);background:#10201a url(${photos.night.jpg}) 50% 6%/cover;background-image:image-set(url(${photos.night.avif}) type("image/avif"),url(${photos.night.jpg}) type("image/jpeg"))}
.day .cover{background-image:url(${photos.day.jpg});background-image:image-set(url(${photos.day.avif}) type("image/avif"),url(${photos.day.jpg}) type("image/jpeg"))}
.lang{position:absolute;right:10px;top:10px;display:grid;place-items:center;min-width:44px;min-height:44px;padding:0 6px;border-radius:999px;background:rgba(16,24,20,.78);font-weight:700;font-size:.88rem;text-decoration:none}
.who{position:relative;display:flex;gap:12px;padding:0 16px;margin-top:-30px}
.who img{flex:none;width:88px;height:88px;border-radius:50%;box-shadow:0 0 0 4px #234430,0 8px 22px rgba(0,0,0,.4)}
.who div{padding-top:36px;min-width:0}
h1{margin:0;font:700 1.6rem/1.1 ${DISPLAY};letter-spacing:-.01em}
.lead{margin-top:3px;font-size:.9rem;color:rgba(247,243,235,.85)}
main{display:grid;gap:10px;padding:14px 14px 0}
.box{border-radius:20px;background:#fffaf0;color:#1e1d1a;box-shadow:0 10px 24px -14px rgba(0,0,0,.65)}
.row{display:flex;align-items:center;gap:12px;min-height:56px;padding:6px 14px 6px 10px;text-decoration:none;transition:transform .18s;-webkit-tap-highlight-color:transparent}
.row:active,.main:active{transform:scale(.97)}
.ic{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%}
.ic svg{width:22px;height:22px}
.tx{flex:1;min-width:0}
.tx b{display:block;font-weight:700;font-size:1.06rem;line-height:1.2}
.tx small{display:block;margin-top:1px;font-size:.84rem;color:#5b564c}
.row>svg{flex:none;width:18px;height:18px;opacity:.45}
.violet{background:#e6dbfb}.violet img{width:30px;height:auto}.gold{background:#ffe2ab;color:#7c4700}.green{background:#cdeed8;color:#12622f}.red{background:#ffdccd;color:#a3301f}.blue{background:#d9e5fb;color:#234f9c}
.vip{padding:12px}
.vip header{display:flex;flex-wrap:wrap;align-items:center;gap:0 12px}.vip .tx{flex:1 1 8.6rem}
.dots{display:flex;justify-content:space-between;margin:10px 0}
.dots i{width:clamp(34px,10.5vw,44px);aspect-ratio:1;border-radius:50%;border:2px solid #c99a4a;display:grid;place-items:center}
.dots svg{width:58%;height:58%;opacity:0;color:#161816}
.dots .on{background:#f2a93b;border-color:#f2a93b;animation:pop .5s cubic-bezier(.3,1.7,.5,1)}
.dots .on svg{opacity:1}
.dots .gift svg{opacity:1;color:#a8700f}
.dots .gift.on{background:#1f9d55;border-color:#1f9d55}.dots .gift.on svg{color:#fff}
@keyframes pop{0%{transform:scale(.2)}}
.main{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;padding:8px 16px;border:0;border-radius:15px;background:#161816;color:#ffc266;font-weight:800;font-size:1.12rem;line-height:1.2;text-align:center;text-decoration:none;transition:transform .18s;-webkit-tap-highlight-color:transparent}
.main small{display:block;font-weight:600;font-size:.85rem}
.main[disabled]{opacity:.6}
#join::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,rgba(255,226,171,.38) 50%,transparent 62%);transform:translateX(-110%);animation:shine 4.2s ease-in-out 1.2s infinite}
@keyframes shine{35%,100%{transform:translateX(110%)}}
.wait{display:flex;align-items:center;gap:10px;min-height:54px;padding:8px 14px;border:2px solid #c98a1f;border-radius:15px;font-size:.86rem;line-height:1.3}
.wait b{display:block;font-size:1.02rem}
.pulse{flex:none;width:14px;height:14px;border-radius:50%;background:#f2a93b;animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{50%{box-shadow:0 0 0 7px rgba(242,169,59,.28)}}
.note{padding:10px 12px;margin:0 0 10px;border-radius:12px;background:#cdeed8;color:#0d4a23;font-weight:700;font-size:.95rem}
.note.bad{background:#ffdccd;color:#7d1f12}
.offer{margin:0 0 10px;padding:8px 12px;border-radius:12px;background:#ffe2ab;font-size:.94rem}
.mine{flex:none;display:inline-flex;align-items:center;min-height:44px;font-weight:700;font-size:.88rem;color:#7c4700;text-underline-offset:3px}
footer{padding:16px 18px 46px;text-align:center;font-size:.86rem;color:rgba(247,243,235,.82)}
footer p{margin:3px 0}
footer a{display:inline-block;padding:10px 6px;font-weight:700;text-underline-offset:3px}
.wifi{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 8px;font-weight:600;color:#f7f3eb}
.wifi svg{flex:none;width:18px;height:18px;color:#ffc266}
#sky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
.in{animation:up .5s cubic-bezier(.2,.8,.2,1) backwards}
.d1{animation-delay:.05s}.d2{animation-delay:.1s}.d3{animation-delay:.15s}
@keyframes up{from{opacity:0;transform:translateY(16px)}}

.sheet{position:fixed;inset:auto 0 0;width:100%;max-width:30rem;max-height:94svh;margin:0 auto;padding:0 18px max(18px,env(safe-area-inset-bottom));border:0;border-radius:28px 28px 0 0;overflow-y:auto;overscroll-behavior:contain;background:#fffaf0;color:#1e1d1a}
.sheet[open]{animation:rise .42s cubic-bezier(.2,.85,.25,1)}
.sheet.bye{animation:sink .22s ease-in forwards}
.sheet::backdrop{background:rgba(8,16,11,.66);animation:fade .3s}
.sheet.bye::backdrop{opacity:0;transition:opacity .2s}
@keyframes rise{from{transform:translateY(100%)}}
@keyframes sink{to{transform:translateY(100%)}}
@keyframes fade{from{opacity:0}}
.tall{height:94svh}
.grab{position:relative;height:30px;margin:0 -18px;touch-action:none;cursor:grab}
.grab::after{content:"";position:absolute;left:50%;top:11px;width:44px;height:5px;margin-left:-22px;border-radius:9px;background:#d5cab4}
.sheet h2{margin:0 0 12px;font:700 1.45rem/1.15 ${DISPLAY};text-align:center;text-wrap:balance}
.sheet .note{margin-top:12px}
.pass{position:relative;overflow:hidden;max-width:20rem;margin:0 auto;border-radius:20px;background:#0f1622;color:#f9f5ec;box-shadow:0 18px 34px -18px rgba(15,22,34,.9)}
.ptop{display:flex;align-items:center;gap:10px;padding:10px 14px}
.ptop img{width:42px;height:42px;border-radius:50%}
.ptop b{flex:1;font:700 1.15rem/1.15 ${DISPLAY}}
.ptop b span{display:block;font:600 .78rem/1.3 ${SANS};color:#f2c66d}
.ptop p{text-align:right;font-weight:700;font-size:1.12rem;line-height:1.1}
.ptop p small{display:block;font-weight:600;font-size:.68rem;letter-spacing:.08em;text-transform:uppercase;color:#f2c66d}
.pimg{height:clamp(70px,19svh,140px);background:url(/loyalty/assets/turkish-bar-night.jpg) 50% 12%/cover}
.pbot{padding:12px 14px 14px}
.pbot>p{font-weight:700;font-size:.95rem}
.pbot .num{margin-top:2px;font-weight:600;font-size:.86rem;color:#bcc7d6}
.pass .dots{margin:9px 0 8px}.pass .dots i{width:36px}
.pass .dots i{border-color:#f2c66d}
.pass .dots .on{background:#f2c66d}.pass .dots .gift svg{color:#f2c66d}
.pass .dots .gift.on{background:#35be6e;border-color:#35be6e}.pass .dots .gift.on svg{color:#0f1622}
.pass::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,240,205,.5) 50%,transparent 65%);transform:translateX(-110%)}
.build .ptop img{animation:bdot .35s .25s cubic-bezier(.3,1.6,.5,1) backwards}
.build .ptop b{animation:btype .5s .45s steps(14) backwards}
.build .ptop p{animation:fade .3s .85s backwards}
.build .pimg{animation:bphoto .7s 1s backwards}
.build .pbot>p{animation:btype .45s 1.55s steps(16) backwards}
.build .dots i{animation:bdot .3s cubic-bezier(.3,1.7,.5,1) backwards}
.build .dots i:nth-child(1){animation-delay:1.7s}.build .dots i:nth-child(2){animation-delay:1.8s}.build .dots i:nth-child(3){animation-delay:1.9s}.build .dots i:nth-child(4){animation-delay:2s}.build .dots i:nth-child(5){animation-delay:2.1s}.build .dots i:nth-child(6){animation-delay:2.25s}
.ready::after{animation:gleam .9s ease-out}
@keyframes bdot{from{opacity:0;transform:scale(0)}}
@keyframes btype{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
@keyframes bphoto{from{opacity:0;filter:blur(18px);transform:scale(1.12)}}
@keyframes gleam{to{transform:translateX(110%)}}
.after{display:grid;gap:8px;max-width:20rem;margin:14px auto 0;transition:opacity .3s}
.after.off{opacity:0;visibility:hidden}
.main.google{min-height:0;padding:4px;background:none}
.main.google img{display:block;width:min(250px,70vw);height:auto}
.quiet{min-height:48px;padding:0 16px;border:0;border-radius:15px;background:#efe5d0;font-weight:700}
.fine{text-align:center;font-size:.82rem;color:#5b564c}
.fine a{display:inline-block;padding:8px 2px}
.x{position:absolute;right:8px;top:8px;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:#5b564c}
.x svg{width:22px;height:22px}
#idea h2{text-align:left;padding-right:44px;margin-bottom:6px}
#idea label{display:block;margin:12px 0 6px;font-weight:700}
#idea textarea{display:block;width:100%;min-height:116px;padding:12px;border:2px solid #a8987a;border-radius:15px;background:#fff;color:#1e1d1a;font:1.06rem/1.4 ${SANS};resize:vertical}
#idea textarea:focus{outline:0;border-color:#a8700f}
#idea .main{margin-top:12px}
.wa{display:inline-flex;align-items:center;min-height:48px;font-weight:700;color:#12622f}
.thanks{display:grid;justify-items:center;gap:14px;padding:26px 0 10px;text-align:center;font:700 1.4rem/1.2 ${DISPLAY};outline:0}
.thanks .ic{width:76px;height:76px;animation:pop .5s cubic-bezier(.3,1.7,.5,1)}.thanks .ic svg{width:40px;height:40px}
.thanks .main{font-family:${SANS}}
.play{height:100svh;height:100dvh;max-height:none;padding:0;overflow:hidden;border-radius:0;background:#241452;color:#f7f3eb}
.play[open]{display:flex;flex-direction:column}
.play .grab{flex:none;display:flex;align-items:center;gap:10px;height:48px;margin:0;padding:0 56px 0 12px;background:#162a1e;font-weight:700;font-size:.98rem;line-height:1.15}
.play .grab::after{display:none}
.play .grab img{width:32px;height:32px;border-radius:50%}
.play .x{top:2px;right:4px;color:inherit}
.play iframe{flex:1;display:block;width:100%;min-height:0;border:0}

@media (max-width:360px){.tx b{font-size:1rem}.tx small{font-size:.8rem}.row>svg{display:none}main{padding:12px 12px 0}}
@media (max-height:600px){.cover{height:clamp(56px,14svh,96px)}.who{margin-top:-24px}.who img{width:70px;height:70px}.who div{padding-top:27px}h1{font-size:1.4rem}.lead{font-size:.84rem;margin-top:1px}main{gap:7px;padding-top:9px}.vip{padding:9px 10px}.vip .dots{margin:8px 0}.dots i{width:36px}.row{min-height:50px;padding-top:4px;padding-bottom:4px}.ic{width:38px;height:38px}.main{min-height:50px}}
@media (max-height:500px){.cover{height:46px}.lang{top:4px;right:6px}.who{margin-top:-16px}.who img{width:56px;height:56px}.who div{padding-top:18px}h1{font-size:1.25rem}.lead{font-size:.78rem}main{gap:5px;padding-top:6px}.vip{padding:6px 8px}.vip .ic{display:none}.vip .dots{margin:5px 0}.dots i{width:28px}.row{min-height:48px;padding-top:4px;padding-bottom:4px}.row .ic{width:34px;height:34px}.row small{display:none}.main{min-height:48px;font-size:1.06rem}}
@view-transition{navigation:auto}
::view-transition-old(root){animation:sink .28s ease-in forwards;z-index:2}
::view-transition-new(root){animation:none}
@media (prefers-reduced-motion:reduce){*,*::before,*::after,::backdrop{animation:none!important;transition:none!important}#sky{display:none}@view-transition{navigation:none}}
`;

const line = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const NEXT = line('<path d="M9 5l7 7-7 7"/>', 2.4);
const TICK = line('<path d="M5 13l5 5 9-11"/>', 4);
const CROSS = line('<path d="M6 6l12 12M18 6 6 18"/>', 2.2);
const GIFT = line('<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-5 0-6-5-3-5 2 0 3 3 3 5zm0 0c5 0 6-5 3-5-2 0-3 3-3 5z"/>', 2.2);
const BOOK = line('<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5c-.8 0-1.5-.7-1.5-1.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>');
const BUBBLE = line('<path d="M4 5h16v12h-9l-4.5 3.5V17H4z"/><path d="M8 9h8M8 13h5"/>');
const WIFI = line('<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.4a9.5 9.5 0 0 1 13 0M8.7 15.7a5 5 0 0 1 6.6 0M12 19v.01"/>', 2.2);
const STAR = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>`;
const DOTS = `<div class="dots" aria-hidden="true">${`<i>${TICK}</i>`.repeat(5)}<i class="gift">${GIFT}</i></div>`;

/** Gem Jar, the live web version, always the newest one. */
export const GAME = "https://sinadehesh.github.io/Happy-Fruit-merge/gems/";

// Runs in the customer's browser, after clubCore. Plain JavaScript, no libraries.
function browser(api, server, lang, T) {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const say = (text, bad) => {
    $("note").hidden = !text;
    $("note").textContent = text || "";
    $("note").classList.toggle("bad", Boolean(bad));
    top();
  };
  // The bar over the game says what is happening with the stamp.
  const top = () => ($("top").textContent = $("note").textContent || (club.asked ? T.waiting : T.h1));
  let sparks = () => {};
  const club = clubCore(api, server, lang, T, { draw, say, cheer: () => sparks() });

  function draw() {
    const card = club.card;
    const n = card ? card.stamps : 0;
    const full = card && n >= card.goal;
    document.querySelectorAll(".dots").forEach((row) => row.querySelectorAll("i").forEach((dot, i) => dot.classList.toggle("on", i < 5 ? i < n : n >= 5)));
    $("join").hidden = Boolean(card);
    $("ask").hidden = !card || club.asked > 0;
    $("wait").hidden = !club.asked;
    top();
    $("open").hidden = !card;
    $("offer").hidden = !(card && card.offer);
    $("vipTitle").textContent = card ? club.left() : T.vipTitle;
    $("vipHint").textContent = !card ? T.vipHint : full ? T.anyDrink : T.toFree;
    if (!card) return;
    $("ask").textContent = full ? T.askFree : T.ask;
    $("first").textContent = full ? T.askFree : n ? T.ask : T.firstAsk;
    $("offer").textContent = card.offer || "";
    $("count").textContent = `${n}/${card.goal}`;
    $("number").textContent = `${T.number} ${card.shown}`;
    const w = club.wallet();
    $("save").hidden = !(w && card.key);
    if (w) club.label($("save"), w);
  }

  // ---------- the sheets ----------

  function open(sheet) {
    sheet.classList.remove("bye");
    sheet.showModal();
  }
  async function close(sheet) {
    if (!sheet.open || sheet.classList.contains("bye")) return;
    sheet.classList.add("bye");
    await wait(calm ? 0 : 210);
    sheet.close();
    sheet.classList.remove("bye");
  }
  document.querySelectorAll(".sheet").forEach((sheet) => {
    // A tap beside the sheet, "Close", and pulling the handle down all close it.
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet ? e.clientY < sheet.getBoundingClientRect().top : e.target.closest("[data-close]")) close(sheet);
    });
    const grab = sheet.querySelector(".grab");
    let from = null;
    grab.onpointerdown = (e) => {
      from = e.clientY;
      grab.setPointerCapture(e.pointerId);
    };
    grab.onpointermove = (e) => {
      if (from !== null) sheet.style.transform = `translateY(${Math.max(0, e.clientY - from)}px)`;
    };
    grab.onpointerup = grab.onpointercancel = async (e) => {
      const far = from !== null && e.clientY - from > 80;
      from = null;
      if (far) await close(sheet);
      sheet.style.transform = "";
    };
  });

  // ---------- the VIP card ----------

  // One tap makes the card. It is drawn piece by piece while the server answers.
  $("join").onclick = async (e) => {
    const sheet = $("made");
    if (!sheet.showModal) return; // an old browser follows the link to /club/
    e.preventDefault();
    say("");
    $("pass").className = "pass build";
    $("madeTitle").textContent = T.building;
    $("after").className = "after off";
    open(sheet);
    const [ok] = await Promise.all([club.make(), wait(calm ? 0 : 2600)]);
    if (!ok) return close(sheet); // the note on the page says why
    $("madeTitle").textContent = T.built;
    $("pass").className = "pass ready";
    $("after").className = "after";
    if (sheet.open) $("first").focus({ preventScroll: true });
  };
  const request = async (button) => {
    button.disabled = true;
    await club.request();
    button.disabled = false;
  };
  $("ask").onclick = () => request($("ask"));
  $("first").onclick = () => {
    close($("made"));
    request($("first"));
  };
  $("save").onclick = () => club.save();

  // ---------- the suggestion box ----------

  const tell = (text) => {
    $("ideaNote").hidden = !text;
    $("ideaNote").textContent = text || "";
  };
  $("ideaOpen").onclick = (e) => {
    if (!$("idea").showModal) return; // an old browser follows the link to WhatsApp
    e.preventDefault();
    tell("");
    $("ideaForm").hidden = false;
    $("ideaDone").hidden = true;
    open($("idea"));
  };
  $("ideaForm").onsubmit = async (e) => {
    e.preventDefault();
    const text = $("ideaText").value.trim();
    tell("");
    if (text.length < 3) {
      tell(T.ideaEmpty);
      return $("ideaText").focus();
    }
    const button = $("ideaSend");
    const label = button.textContent;
    button.disabled = true;
    button.textContent = T.sending;
    try {
      const r = await club.ask({ do: "say", text });
      if (r.ok) {
        $("ideaText").value = "";
        $("ideaForm").hidden = true;
        $("ideaDone").hidden = false;
        $("ideaDone").focus();
      } else tell(r.why === "limit" ? T.ideaLimit : r.why === "empty" ? T.ideaEmpty : T.ideaFailed);
    } catch {
      tell(T.ideaFailed); // what they wrote stays in the box
    }
    button.disabled = false;
    button.textContent = label;
  };

  // ---------- the game ----------

  $("playOpen").onclick = (e) => {
    const sheet = $("play");
    if (!sheet.showModal) return; // an old browser follows the link to the game
    e.preventDefault();
    if (sheet.open) return;
    const game = document.createElement("iframe");
    game.title = "Gem Jar";
    game.allow = "autoplay; fullscreen";
    game.src = $("playOpen").getAttribute("href");
    sheet.append(game);
    open(sheet);
    if (club.card) club.watch(); // a stamp can land while they play
  };
  // Closed: the game saves itself, stops its music and leaves the phone's memory.
  $("play").addEventListener("close", () => $("play").querySelectorAll("iframe").forEach((game) => game.remove()));

  // ---------- snow in winter, small warm lights the rest of the year ----------

  function sky() {
    const canvas = $("sky");
    const g = canvas.getContext("2d");
    const month = new Date().getMonth();
    const snow = month === 11 || month < 2;
    const pile = document.createElement("canvas"); // the snow that has settled
    const p = pile.getContext("2d");
    const DEEP = 34;
    let w = 0;
    let h = 0;
    let heights = [];
    let tilt = 0;
    let last = 0;
    let gold = [];
    let cards = []; // snow falls behind the white cards, the logo and the name, so it never covers a word
    let bits = [];
    const any = (a, b) => a + Math.random() * (b - a);
    const fresh = () => (snow ? { x: any(0, w), y: any(-40, -4), r: any(1.1, 3), v: any(26, 62), s: any(0, 6.3) } : { x: any(0, w), y: h + 4, r: any(1, 2.3), v: any(-14, -5), s: any(0, 6.3) });
    function size() {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      cards = [...document.querySelectorAll(".box,.who img,h1,.lead")].map((c) => {
        const at = { l: 0, t: 0 };
        for (let e = c; e && e !== document.body; e = e.offsetParent) {
          at.l += e.offsetLeft;
          at.t += e.offsetTop;
        }
        return { ...at, r: at.l + c.offsetWidth, b: at.t + c.offsetHeight };
      });
      if (w === document.body.clientWidth && h === document.body.clientHeight) return;
      w = document.body.clientWidth;
      h = document.body.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      pile.width = w * ratio;
      pile.height = DEEP * ratio;
      p.setTransform(ratio, 0, 0, ratio, 0, 0);
      p.fillStyle = "#fff";
      heights = new Array(Math.ceil(w / 5) + 1).fill(0);
      if (!bits.length) bits = Array.from({ length: snow ? 46 : 26 }, () => ({ ...fresh(), y: snow ? any(-h * 0.7, h * 0.5) : any(0, h) }));
    }
    const dot = (to, x, y, r) => {
      to.beginPath();
      to.arc(x, y, r, 0, 6.3);
      to.fill();
    };
    function frame(now) {
      requestAnimationFrame(frame);
      if (now - last < 30 || $("play").open) return; // about 30 pictures a second is enough
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, w, h);
      g.fillStyle = snow ? "#fff" : "#ffd58a";
      bits.forEach((b, i) => {
        b.s += dt;
        b.y += b.v * dt;
        b.x += (Math.sin(b.s) * 9 + tilt * Math.abs(b.v)) * dt;
        if (b.x < -4) b.x = w + 3;
        if (b.x > w + 4) b.x = -3;
        if (snow) {
          const c = Math.max(0, Math.min(heights.length - 1, Math.round(b.x / 5)));
          if (b.y > h - heights[c]) {
            if (heights[c] < DEEP - 8) {
              dot(p, b.x, DEEP - heights[c] - 1, b.r);
              // Snow slides to the lower side, so the heap stays soft.
              const low = [c, c - 1, c + 1].filter((k) => k in heights).sort((m, n) => heights[m] - heights[n])[0];
              heights[low] += b.r * 0.55;
            }
            bits[i] = fresh();
            return;
          }
          g.globalAlpha = 0.9;
        } else {
          if (b.y < -6) bits[i] = fresh();
          g.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(b.s * 0.9));
        }
        if (!cards.some((c) => b.x > c.l && b.x < c.r && b.y > c.t && b.y < c.b)) dot(g, b.x, b.y, b.r);
      });
      g.globalAlpha = 1;
      if (snow) g.drawImage(pile, 0, h - DEEP, w, DEEP);
      // A stamp has landed: a short burst of gold.
      gold = gold.filter((b) => (b.t -= dt) > 0);
      g.fillStyle = "#e8902a";
      for (const b of gold) {
        b.vy += 420 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        g.globalAlpha = Math.min(1, b.t * 2);
        dot(g, b.x, b.y, b.r);
      }
      g.globalAlpha = 1;
    }
    sparks = () => {
      const lit = document.querySelectorAll("#vip .dots .on");
      const at = (lit[lit.length - 1] || $("vip")).getBoundingClientRect();
      const base = document.body.getBoundingClientRect();
      for (let i = 0; i < 34; i++) gold.push({ x: at.x + at.width / 2 - base.x, y: at.y + at.height / 2 - base.y, vx: any(-170, 170), vy: any(-330, -60), r: any(1.5, 4), t: any(0.7, 1.4) });
    };
    // Phones that share their tilt without asking blow the snow sideways.
    addEventListener("deviceorientation", (e) => (tilt = Math.max(-1.2, Math.min(1.2, (e.gamma || 0) / 35))));
    const watch = new ResizeObserver(size);
    watch.observe(document.body);
    watch.observe($("vip"));
    size();
    requestAnimationFrame(frame);
  }
  if (!calm) sky();

  draw();
  if (club.card) club.watch();
  else club.recall();
  club.info();
}

/**
 * ctx: { lang, t, to, cfg, fonts, photos: { day, night } (each { jpg, avif }),
 *   urls: { self, it, en, other, home, menu, club, review, ogImage }, hoursSentence }
 */
export function renderReviewPage(ctx) {
  const { lang, t, to, cfg, fonts, photos, urls, hoursSentence } = ctx;
  const rp = t.reviewPage;
  const cp = t.clubPage;
  const whatsapp = `https://wa.me/${cfg.whatsapp}`;
  const words = JSON.stringify({ ...cp.js, ...rp.js, number: cp.number, waiting: cp.wait, h1: rp.h1, firstAsk: rp.firstAsk, vipTitle: rp.vipTitle, vipHint: rp.vipHint, googleButton: `/club/google-wallet-${lang}.svg` }).replace(/</g, "\\u003c");
  const row = (o) => `<a class="box row in ${o.d}"${o.id ? ` id="${o.id}"` : ""} href="${esc(o.href)}" rel="noopener"><span class="ic ${o.tint}">${o.icon}</span><span class="tx"><b>${esc(o.text)}</b><small>${esc(o.hint)}</small></span>${NEXT}</a>`;
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(rp.title)}</title>
<meta name="description" content="${esc(rp.description)}">
<link rel="canonical" href="${urls.self}">
<link rel="alternate" hreflang="it" href="${urls.it}">
<link rel="alternate" hreflang="en" href="${urls.en}">
<link rel="alternate" hreflang="x-default" href="${urls.it}">
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#1c3626">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(rp.title)}">
<meta property="og:description" content="${esc(rp.description)}">
<meta property="og:url" content="${urls.self}">
<meta property="og:image" content="${urls.ogImage}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${fontPreload(fonts)}
<script>try{var h=+new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Rome",hour:"2-digit",hourCycle:"h23"}).format(new Date());if(h>5&&h<17)document.documentElement.className="day"}catch(e){}</script>
<style>${(fontCss(fonts) + css(photos)).replace(/\n/g, "")}</style>
</head>
<body>
<div class="page">
<div class="cover" role="img" aria-label="${esc(rp.photo)}"></div>
<a class="lang" href="${urls.other}" hreflang="${to.htmlLang}" lang="${to.htmlLang}" title="${esc(t.langSwitch.title)}">${esc(t.langSwitch.short)}</a>
<div class="who"><img src="/club/logo.webp" width="88" height="88" alt=""><div><h1>${esc(rp.h1)}</h1><p class="lead">${esc(rp.lead)}</p></div></div>
<main>
<section id="vip" class="box vip in" aria-labelledby="vipTitle">
<p id="note" class="note" role="status" hidden></p>
<header><span class="ic gold">${GIFT}</span><div class="tx"><b id="vipTitle">${esc(rp.vipTitle)}</b><small id="vipHint">${esc(rp.vipHint)}</small></div><a id="open" class="mine" href="${urls.club}" hidden>${esc(rp.openCard)}</a></header>
${DOTS}
<p id="offer" class="offer" hidden></p>
<a id="join" class="main" href="${urls.club}?add=1" rel="nofollow">${esc(rp.vipCta)}</a>
<button type="button" id="ask" class="main" hidden>${esc(cp.ask)}</button>
<div id="wait" class="wait" role="status" hidden><span class="pulse" aria-hidden="true"></span><div><b>${esc(cp.wait)}</b>${esc(cp.waitHint)}</div></div>
</section>
${row({ d: "d1", tint: "green", icon: STAR, href: urls.review, text: rp.reviewCta, hint: rp.reviewHint })}
${row({ d: "d2", tint: "red", icon: BOOK, href: urls.menu, text: rp.menuCta, hint: rp.menuHint })}
${row({ d: "d3", tint: "blue", icon: BUBBLE, id: "ideaOpen", href: whatsapp, text: rp.ideaCta, hint: rp.ideaHint })}
${row({ d: "d3", tint: "violet", icon: '<img src="/club/gem.webp" width="30" height="30" alt="">', id: "playOpen", href: GAME, text: rp.gameCta, hint: rp.gameHint })}
</main>
<footer>
<p class="wifi">${WIFI}${esc(rp.wifi)}</p>
<p>${esc(hoursSentence)}</p>
<p>${esc(cfg.address.street)}, ${esc(cfg.address.postalCode)} ${esc(cfg.address.city)}</p>
<p><a href="tel:${cfg.phoneHref}">${esc(cfg.phoneIntl)}</a> · <a href="${urls.home}">${esc(rp.back)}</a></p>
</footer>
</div>
<canvas id="sky" aria-hidden="true"></canvas>

<dialog id="made" class="sheet" aria-labelledby="madeTitle"><div class="grab"></div>
<h2 id="madeTitle" aria-live="polite">${esc(rp.js.building)}</h2>
<div id="pass" class="pass"><div class="ptop"><img src="/club/logo.webp" width="42" height="42" alt=""><b>Turkish Bar<span>${esc(rp.cardName)}</span></b><p><small>${esc(rp.cardStamps)}</small><span id="count">0/5</span></p></div>
<div class="pimg"></div>
<div class="pbot"><p>${esc(rp.vipTitle)}</p>${DOTS}<p id="number" class="num">&nbsp;</p></div></div>
<div id="after" class="after">
<button type="button" id="save" class="main" hidden></button>
<button type="button" id="first" class="main">${esc(rp.firstAsk)}</button>
<button type="button" class="quiet" data-close>${esc(rp.done)}</button>
<p class="fine">${esc(rp.dataNote)} <a href="${urls.club}#dati">${esc(rp.dataLink)}</a></p>
</div></dialog>

<dialog id="idea" class="sheet tall" aria-labelledby="ideaTitle"><div class="grab"></div>
<form id="ideaForm" novalidate><h2 id="ideaTitle">${esc(rp.ideaTitle)}</h2>
<p>${esc(rp.ideaLead)}</p>
<label for="ideaText">${esc(rp.ideaLabel)}</label>
<textarea id="ideaText" maxlength="600" autofocus></textarea>
<p id="ideaNote" class="note bad" role="alert" hidden></p>
<button id="ideaSend" class="main">${esc(rp.ideaSend)}</button>
<a class="wa" href="${whatsapp}">${esc(rp.ideaWhatsapp)}</a></form>
<div id="ideaDone" class="thanks" tabindex="-1" role="status" hidden><span class="ic green">${TICK}</span>${esc(rp.js.sent)}<button type="button" class="main" data-close>${esc(rp.done)}</button></div>
<button type="button" class="x" data-close aria-label="${esc(rp.close)}">${CROSS}</button>
</dialog>

<dialog id="play" class="sheet play" aria-label="Gem Jar"><div class="grab"><img src="/club/logo.webp" width="32" height="32" alt=""><span id="top" role="status">${esc(rp.h1)}</span></div>
<button type="button" class="x" data-close aria-label="${esc(rp.gameClose)}">${CROSS}</button></dialog>
<script>${clubCore.toString()}
(${browser.toString()})(${JSON.stringify(cfg.clubApi)},${JSON.stringify(`${cfg.clubServer}/api/club`)},${JSON.stringify(lang)},${words})</script>
</body>
</html>
`;
}
