// "The bar": who we are, the real facts as badges, the chalkboard card
// (real board prices on the front, the köşk fact on the back) and a stack
// of three real photos.
import { useState } from "react";
import { Trees, CircleParking, ShoppingBag, CreditCard, Wifi, RotateCw } from "lucide-react";
import { useApp } from "../context";
import { cx, priceText } from "../lib";
import { Eyebrow, Picture } from "../ui";
import type { MenuItem } from "../types";

const FACT_ICONS = [Trees, CircleParking, ShoppingBag, CreditCard, Wifi];
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1"];
// Items copied onto the chalkboard card, by their Italian name in menu.json.
const BOARD = ["Caffè", "Cappuccino", "Tè caldo", "Spritz", "Birra", "Toast"];
const STACK = ["drink-tavolino.jpg", "tavolini.jpg", "te-tavolino.jpg"];

function Chalkboard() {
  const { t, lang, menu } = useApp();
  const c = t.ui.chalk;
  const [flipped, setFlipped] = useState(false);
  const all = menu.flatMap((cat) => cat.items);
  const items = BOARD.map((name) => all.find((i) => i.it === name)).filter((i): i is MenuItem => Boolean(i));
  return (
    <div className="flip-scene">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={c.label}
        className={cx("flip-card relative grid w-full text-left", flipped && "flipped")}
      >
        <div className="flip-face chalk col-start-1 row-start-1 rounded-2xl border-[10px] border-[#7a5a3a] p-6 text-cream shadow-xl" aria-hidden={flipped}>
          <p className="font-hand text-3xl font-bold text-amber-hi">{c.front}</p>
          <ul className="mt-4 space-y-2.5 font-hand text-2xl">
            {items.map((i) => (
              <li key={i.it} className="flex items-baseline gap-2">
                <span>{lang === "it" ? i.it : i.en}</span>
                <span className="leader" aria-hidden />
                <span className="whitespace-nowrap">{priceText(i.price, lang)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-center gap-2 text-sm text-cream/70">
            <RotateCw aria-hidden className="size-4" />
            {c.hint}
          </p>
        </div>
        <div className="flip-face flip-back chalk col-start-1 row-start-1 flex flex-col justify-center rounded-2xl border-[10px] border-[#7a5a3a] p-8 text-cream shadow-xl" aria-hidden={!flipped}>
          <p className="font-hand text-3xl font-bold text-amber-hi">{c.back}</p>
          <p className="mt-4 font-hand text-[1.7rem] leading-snug">{t.about.archNote.replace(/^[^?]*\?\s*/, "")}</p>
          <p className="mt-6 flex items-center gap-2 text-sm text-cream/70">
            <RotateCw aria-hidden className="size-4" />
            {c.hint}
          </p>
        </div>
      </button>
    </div>
  );
}

function PhotoStack() {
  const { t, photos } = useApp();
  const list = STACK.map((f) => photos.all.find((p) => p.file === f)).filter((p) => p !== undefined);
  const [order, setOrder] = useState(list.map((_, i) => i));
  if (!list.length) return null;
  const front = order[order.length - 1];
  const spots = ["-rotate-6 -translate-x-6 translate-y-4", "rotate-5 translate-x-6 translate-y-1", "-rotate-1"];
  return (
    <figure>
      <div role="group" aria-label={t.ui.stack.label} className="relative mx-auto aspect-[4/5] w-[78%] max-w-sm">
        {order.map((idx, pos) => {
          const p = list[idx];
          return (
            <button
              key={p.file}
              type="button"
              onClick={() => setOrder((o) => [...o.filter((x) => x !== idx), idx])}
              aria-label={p.note}
              aria-current={idx === front}
              className={cx(
                "polaroid absolute inset-0 rounded-sm bg-white p-3 pb-12 shadow-2xl transition-transform duration-500",
                spots[pos] ?? ""
              )}
              style={{ zIndex: pos + 1 }}
            >
              <Picture photo={p} sizes="(max-width: 640px) 75vw, 380px" className="size-full object-cover" />
            </button>
          );
        })}
      </div>
      <figcaption aria-live="polite" className="mt-6 text-center font-hand text-2xl text-ink">
        {list[front]?.note}
      </figcaption>
    </figure>
  );
}

export function Vibe() {
  const { t } = useApp();
  return (
    <section id={t.ids.about} aria-labelledby="vibe-title" className="on-cream bg-cream py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
        <div>
          <Eyebrow>{t.ui.vibe.eyebrow}</Eyebrow>
          <h2 id="vibe-title" className="font-display text-4xl leading-tight font-semibold text-ink sm:text-5xl">
            {t.ui.vibe.title}
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
            <p>{t.about.p1}</p>
            <p className="font-semibold text-ink">{t.about.host}</p>
            <p>{t.about.p3}</p>
          </div>
          <ul className="mt-8 flex flex-wrap gap-3" aria-label={t.facts.length ? t.ui.nav.vibe : undefined}>
            {t.facts.map((f, i) => {
              const Icon = FACT_ICONS[i] ?? Trees;
              return (
                <li
                  key={f}
                  className={cx(
                    "inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink/80 bg-white px-4 py-2 text-[0.95rem] font-semibold text-ink shadow-[3px_3px_0_var(--color-ink)] transition-transform duration-300 hover:rotate-0 hover:-translate-y-0.5",
                    TILTS[i]
                  )}
                >
                  <Icon aria-hidden className="size-4 text-terra" />
                  {f}
                </li>
              );
            })}
          </ul>
          <div className="mt-12 max-w-md">
            <Chalkboard />
          </div>
        </div>
        <PhotoStack />
      </div>
    </section>
  );
}
