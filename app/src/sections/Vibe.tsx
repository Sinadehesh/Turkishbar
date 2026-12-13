// "The bar": who we are, the real facts as badges and a stack of three real
// photos. (The small price board was removed: the full menu is the one place
// with prices, so nobody mistakes a sample for the whole list.)
import { useState } from "react";
import { Trees, CircleParking, ShoppingBag, CreditCard, Wifi } from "lucide-react";
import { useApp } from "../context";
import { cx } from "../lib";
import { Eyebrow, Picture } from "../ui";

const FACT_ICONS = [Trees, CircleParking, ShoppingBag, CreditCard, Wifi];
const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1"];
const STACK = ["drink-tavolino.jpg", "tavolini.jpg", "te-tavolino.jpg"];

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
        </div>
        <PhotoStack />
      </div>
    </section>
  );
}
