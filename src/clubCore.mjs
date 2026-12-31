// The working part of the loyalty card, shared by the two pages that show it:
// the tap page (/recensione/) and the card page (/club/). Each page draws the
// card in its own way; everything that talks to the venue server is here.
//
// The stamps live on that server (site.config.json "clubServer"), never on the
// phone: these pages can only ask. They talk to our own address /api/club/,
// which vercel.json passes on to the server. That way the server can set a
// cookie: iPhones forget what a page saves by itself after about a week, but
// keep that cookie. The repeated "any news?" checks go straight to the server:
// many phones on the bar's Wi-Fi asking our own address every 2 seconds could
// look like an attack to Vercel. If Vercel ever answers with its "verifying
// your browser" page, the request also goes there.
//
// view = { draw(), say(text, bad), cheer() }: cheer is for a stamp that landed.

/** Runs in the customer's browser. Plain JavaScript, no libraries. */
export function clubCore(api, server, lang, T, view) {
  const KEY = "tbt_club_v2";
  const test = new URLSearchParams(location.search).get("prova") === "1";
  const phone = /Android/i.test(navigator.userAgent) ? "google" : /iPhone|iPod/.test(navigator.userAgent) ? "apple" : null;
  let wallets = {};
  let seen = false; // the first check goes through our own address, so the cookie is there
  let until = 0; // look for changes until then
  // asked: the bar has to say OK before then (0 = nothing asked)
  const club = { card: null, asked: 0, test };

  const read = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch {
      return null;
    }
  };
  const keep = (value) => {
    club.card = value;
    try {
      if (value) localStorage.setItem(KEY, JSON.stringify(value));
      else localStorage.removeItem(KEY);
    } catch {
      // Private browsing: the card still works until the page is closed.
    }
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
  club.ask = ask;
  club.old = () => read("tbt_vip_card_v1"); // the first, demo card
  club.wallet = () => (phone && wallets[phone] ? phone : null);

  // Google asks for its own button, unchanged; Apple's badge is only for its
  // developer members, so the iPhone button is plain text.
  club.label = (button, w) => {
    button.classList.toggle("google", w === "google");
    button.innerHTML = w === "google" ? `<img src="${T.googleButton}" width="199" height="55" alt="${T.wallet.google}">` : w ? `${T.wallet[w]}<small>${T.walletHint}</small>` : T.join;
  };

  /** "Ti manca 1 timbro", "La prossima bevanda è gratis!" ... */
  club.left = () => {
    const left = club.card.goal - club.card.stamps;
    return left === 0 ? T.ready : left === 1 ? T.one : T.many.replace("{n}", left);
  };

  async function refresh() {
    if (!club.card) return;
    try {
      const now = await ask({ do: "card", code: club.card.code, key: club.card.key }, seen);
      seen = true;
      if (now.why === "gone") {
        keep(null);
        club.asked = 0;
        view.draw();
        view.say(T.gone, true);
        return;
      }
      if (!now.ok || !club.card) return;
      const before = club.card;
      if (now.stamps !== before.stamps || now.redeemed !== before.redeemed) club.asked = 0;
      const late = club.asked > 0 && Date.now() > club.asked;
      if (late) club.asked = 0;
      keep({ ...club.card, stamps: now.stamps, redeemed: now.redeemed, goal: now.goal, offer: now.offer });
      view.draw();
      if (now.redeemed > before.redeemed) view.say(T.enjoy);
      else if (now.stamps > before.stamps) view.say(T.stamped);
      else if (late) view.say(T.noAnswer, true);
      if (view.cheer && (now.redeemed > before.redeemed || now.stamps > before.stamps)) view.cheer();
    } catch {
      // No connection: the card on the screen still works at the counter.
    }
  }
  /** Looks for new stamps while the page is open, for 5 minutes at a time. */
  club.watch = () => {
    until = Date.now() + 300000;
    refresh();
  };

  /** Asks the bar for a stamp (or the free drink). Only the staff can say OK. */
  club.request = async () => {
    view.say("");
    try {
      const r = await ask({ do: "ask", code: club.card.code });
      if (r.ok) {
        club.asked = Date.now() + 180000;
        until = club.asked + 10000;
      } else view.say(r.why === "limit" ? T.askLimit : r.why === "gone" ? T.gone : T.offline, true);
    } catch {
      view.say(T.offline, true);
    }
    view.draw();
  };

  /** Shows a card that came whole from the server. */
  club.hold = (r) => {
    keep({ code: r.code, key: r.key, shown: r.shown, stamps: r.stamps, redeemed: r.redeemed, goal: r.goal, offer: r.offer, qr: r.qr });
    view.draw();
    club.watch();
  };

  /** Makes a card, unless this phone has one. True when there is a card. */
  club.make = async () => {
    if (club.card) return true;
    try {
      const r = await ask({ do: "new" });
      if (r.ok) club.hold(r);
      else view.say(r.why === "limit" ? T.limit : T.offline, true);
    } catch {
      view.say(T.offline, true);
    }
    return Boolean(club.card);
  };

  /** Opens the card in this phone's wallet. */
  club.save = async () => {
    try {
      const r = await ask({ do: club.wallet(), code: club.card.code, key: club.card.key }, true);
      if (r.ok) location.href = r.url;
      else view.say(T.noWallet, true);
    } catch {
      view.say(T.offline, true);
    }
  };

  club.remove = async () => {
    try {
      const r = await ask({ do: "delete", code: club.card.code, key: club.card.key });
      if (!r.ok && r.why !== "gone") return view.say(T.offline, true);
      keep(null);
      club.asked = 0;
      view.draw();
      view.say(T.deleted);
      scrollTo(0, 0);
    } catch {
      view.say(T.offline, true);
    }
  };

  /** The phone forgot the card? The website's cookie may still know it. */
  club.recall = () =>
    ask({ do: "mine" })
      .then((r) => r.ok && !club.card && club.hold(r))
      .catch(() => {});

  /** Which wallet buttons may show. */
  club.info = () =>
    (phone ? ask({ do: "info" }, true) : Promise.resolve({}))
      .then((r) => {
        wallets = r;
        view.draw();
      })
      .catch(() => {});

  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && club.watch());
  // Every 2 seconds while waiting for the OK, else every 6.
  let ticks = 0;
  setInterval(() => document.visibilityState === "visible" && Date.now() < until && (club.asked || ++ticks % 3 === 0) && refresh(), 2000);

  club.card = read(KEY);
  return club;
}
