// Reviews: the real Google excerpts, word for word, in a carousel that moves
// on every 6 seconds (it stops on hover, on focus and when motion is reduced).
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star, Quote, ExternalLink } from "lucide-react";
import { useApp } from "../context";
import { cx, fill } from "../lib";
import { Eyebrow } from "../ui";

export function Reviews() {
  const { t, lang, reviews, reduceMotion } = useApp();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [userMoved, setUserMoved] = useState(false);
  const touch = useRef<number | null>(null);
  const items = reviews?.items ?? [];
  const n = items.length;
  useEffect(() => {
    if (n < 2 || paused || reduceMotion || userMoved) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % n), 6000);
    return () => window.clearInterval(id);
  }, [n, paused, reduceMotion, userMoved]);
  if (!reviews || !n) return null;
  const go = (to: number) => {
    setUserMoved(true);
    setI(((to % n) + n) % n);
  };
  const ui = t.ui.reviewsUi;

  return (
    <section id={t.ids.reviews} aria-labelledby="reviews-title" className="on-cream bg-cream-2 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <Eyebrow>{t.reviews.eyebrow}</Eyebrow>
        <h2 id="reviews-title" className="font-display text-4xl leading-tight font-semibold text-ink sm:text-5xl">
          {t.reviews.title}
        </h2>
        <p className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 text-ink-soft">
          <span className="flex text-amber" aria-hidden>
            {Array.from({ length: 5 }, (_, k) => (
              <Star key={k} className="size-5 fill-current" />
            ))}
          </span>
          <span className="font-semibold">{t.reviews.rating}</span>
        </p>

        <div
          className="relative mt-10"
          role="region"
          aria-roledescription="carousel"
          aria-label={ui.label}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current == null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
            touch.current = null;
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(i + 1);
            if (e.key === "ArrowLeft") go(i - 1);
          }}
        >
          <div className="overflow-hidden rounded-3xl">
            <ul
              className={cx("flex", !reduceMotion && "transition-transform duration-500 ease-out")}
              style={{ transform: `translateX(-${i * 100}%)` }}
              aria-live={userMoved ? "polite" : "off"}
            >
              {items.map((r, k) => (
                <li
                  key={r.name}
                  className="w-full shrink-0 px-2 pt-1 pb-3"
                  aria-roledescription="slide"
                  aria-label={`${k + 1} / ${n}`}
                  aria-hidden={k !== i}
                  {...(k !== i ? { inert: true } : {})}
                >
                  <figure className="relative rounded-3xl bg-white px-6 py-10 shadow-[6px_6px_0_var(--color-ink)] ring-2 ring-ink sm:px-14 sm:py-14">
                    <Quote aria-hidden className="absolute top-6 left-6 size-10 text-amber" />
                    <blockquote lang={r.lang !== lang ? r.lang : undefined}>
                      <p className="font-display text-2xl leading-snug text-ink sm:text-3xl">“{r.text}”</p>
                    </blockquote>
                    <figcaption className="mt-6 font-hand text-2xl font-bold text-terra">
                      {r.name}
                      {r.label && <span className="mt-1 block font-sans text-sm font-medium text-ink-soft">{t.reviews[r.label]}</span>}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4">
            <button type="button" onClick={() => go(i - 1)} aria-label={ui.prev} className="grid size-12 place-items-center rounded-full border-2 border-ink text-ink hover:bg-ink hover:text-cream">
              <ChevronLeft aria-hidden className="size-6" />
            </button>
            <div className="flex items-center gap-1">
              {items.map((r, k) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => go(k)}
                  aria-label={fill(ui.pick, { name: r.name })}
                  aria-current={k === i}
                  className="grid size-8 place-items-center"
                >
                  <span className={cx("block h-2.5 rounded-full transition-all", k === i ? "w-7 bg-terra" : "w-2.5 bg-ink/25")} />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(i + 1)} aria-label={ui.next} className="grid size-12 place-items-center rounded-full border-2 border-ink text-ink hover:bg-ink hover:text-cream">
              <ChevronRight aria-hidden className="size-6" />
            </button>
          </div>
        </div>

        <a
          href={reviews.url}
          target="_blank"
          rel="noopener"
          className="coaster mt-10 inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 font-bold text-cream hover:bg-canopy"
        >
          <Star aria-hidden className="size-4" />
          {t.reviews.more}
          <ExternalLink aria-hidden className="size-4" />
        </a>
        <p className="mx-auto mt-5 max-w-2xl text-sm text-ink-soft">{t.reviews.note}</p>
      </div>
    </section>
  );
}
