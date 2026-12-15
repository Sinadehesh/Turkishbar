// "The bar": who we are, the real facts as badges and a pile of real photos
// that turns by itself (pause button; still when reduced motion is on). (The small price board was removed: the full menu is the one place
// with prices, so nobody mistakes a sample for the whole list.)
import { useEffect, useRef, useState } from "react";
import { Trees, CircleParking, ShoppingBag, CreditCard, Wifi, Pause, Play } from "lucide-react";
import { useApp } from "../context";
import { cx } from "../lib";
import { Eyebrow, Picture } from "../ui";

const FACT_ICONS = [Trees, CircleParking, ShoppingBag, CreditCard, Wifi];
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1"];
// First file is on top when the page opens.
const STACK = ["natale.jpg", "natale-2.jpg", "natale-3.jpg", "natale-4.jpg"];
const EVERY_MS = 4500;

/** The photos as a pile of Polaroids that turns by itself; a tap shows the next one. */
function PhotoStack() {
  const { t, photos, reduceMotion } = useApp();
  const ui = t.ui.stack;
  const list = STACK.map((f) => photos.all.find((p) => p.file === f)).filter((p) => p !== undefined);
  // order: bottom of the pile first, top last.
  const [order, setOrder] = useState(() => list.map((_, i) => i).reverse());
  const [stopped, setStopped] = useState(false);
  const [hover, setHover] = useState(false);
  const [tick, setTick] = useState(0);
  const n = list.length;
  const touch = useRef<{ x: number; y: number } | null>(null);
  const next = () => setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
  const prev = () => setOrder((o) => [...o.slice(1), o[0]]);
  useEffect(() => {
    if (n < 2 || stopped || hover || reduceMotion) return;
    const id = window.setInterval(() => {
      if (!document.hidden) next();
    }, EVERY_MS);
    return () => window.clearInterval(id);
  }, [n, stopped, hover, reduceMotion, tick]);
  if (!n) return null;
  const front = order[n - 1];
  const spotFor = (pos: number) =>
    pos === n - 1 ? "-rotate-1" : pos === n - 2 ? "rotate-5 translate-x-6 translate-y-1" : "-rotate-6 -translate-x-6 translate-y-4";
  return (
    <figure onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={ui.label}
        className="relative mx-auto aspect-[4/5] w-[78%] max-w-sm touch-pan-y"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return; // a tap or a page scroll
          e.preventDefault(); // no extra "tap" after the swipe
          if (dx < 0) next();
          else prev();
          setTick((x) => x + 1);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") next();
          if (e.key === "ArrowLeft") prev();
        }}
      >
        {order.map((idx, pos) => {
          const p = list[idx];
          const isFront = idx === front;
          return (
            <button
              key={p.file}
              type="button"
              onClick={() => {
                if (isFront) next();
                else setOrder((o) => [...o.filter((x) => x !== idx), idx]);
                setTick((x) => x + 1); // a full wait before the next automatic turn
              }}
              aria-label={isFront ? `${p.note}. ${ui.next}` : p.note}
              aria-current={isFront}
              tabIndex={isFront ? 0 : -1}
              className={cx("polaroid absolute inset-0 rounded-sm bg-white p-3 pb-12 shadow-2xl", !reduceMotion && "transition-transform duration-500", spotFor(pos))}
              style={{ zIndex: pos + 1 }}
            >
              <Picture photo={p} sizes="(max-width: 640px) 75vw, 380px" className="size-full object-cover" />
            </button>
          );
        })}
      </div>
      <figcaption className="mt-6 flex items-center justify-center gap-3 text-center font-hand text-2xl text-ink">
        <span aria-live={stopped ? "polite" : "off"}>{list[front]?.note}</span>
        {n > 1 && !reduceMotion && (
          <button
            type="button"
            onClick={() => setStopped((x) => !x)}
            aria-label={stopped ? ui.play : ui.pause}
            className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink/30 font-sans text-ink hover:border-ink"
          >
            {stopped ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
          </button>
        )}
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
        </div>
        <PhotoStack />
      </div>
    </section>
  );
}
