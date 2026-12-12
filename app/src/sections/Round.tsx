// "Your round": an optional reminder of what the table wants, with a bill
// splitter and a big-text counter mode. Nothing is sent or stored: it is not
// an online order.
import { useState } from "react";
import { Minus, Plus, Trash2, Users, ReceiptText, Store } from "lucide-react";
import { useApp } from "../context";
import { cx, euro, fill, high, low } from "../lib";
import { Overlay } from "../ui";
import type { Lang } from "../types";

function range(lo: number, hi: number, lang: Lang) {
  if (lo === hi) return euro(lo, lang);
  return lang === "en" ? `${euro(lo, lang)} to ${euro(hi, lang)}` : `${euro(lo, lang)} - ${euro(hi, lang)}`;
}

function useTotals() {
  const { round } = useApp();
  const n = round.reduce((s, l) => s + l.qty, 0);
  const lo = round.reduce((s, l) => s + low(l.item.price) * l.qty, 0);
  const hi = round.reduce((s, l) => s + high(l.item.price) * l.qty, 0);
  return { n, lo, hi };
}

export function RoundPill() {
  const { t, lang, open, overlay } = useApp();
  const { n, lo, hi } = useTotals();
  if (!n || overlay === "round") return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <button
        type="button"
        onClick={() => open("round")}
        className="coaster anim-rise pointer-events-auto flex min-h-14 items-center gap-3 rounded-full bg-terra py-2 pr-2 pl-5 text-left font-bold text-white shadow-2xl"
      >
        <ReceiptText aria-hidden className="size-5" />
        <span>{fill(t.ui.round.pill, { n, total: range(lo, hi, lang) })}</span>
        <span className="rounded-full bg-white/20 px-3 py-2 text-sm">{t.ui.round.view}</span>
      </button>
    </div>
  );
}

function Stepper({
  value,
  onLess,
  onMore,
  lessLabel,
  moreLabel,
  min = 0,
  max = 50,
}: {
  value: number;
  onLess: () => void;
  onMore: () => void;
  lessLabel: string;
  moreLabel: string;
  min?: number;
  max?: number;
}) {
  return (
    <div className="inline-flex items-center rounded-full border-2 border-ink/15 bg-white">
      <button type="button" onClick={onLess} disabled={value <= min} aria-label={lessLabel} className="grid size-11 place-items-center rounded-full hover:bg-ink/5 disabled:opacity-35">
        <Minus aria-hidden className="size-4" />
      </button>
      <span className="w-8 text-center text-lg font-bold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" onClick={onMore} disabled={value >= max} aria-label={moreLabel} className="grid size-11 place-items-center rounded-full hover:bg-ink/5 disabled:opacity-35">
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}

export function RoundDrawer() {
  const { t, lang, overlay, close, round, setQty, setNote, clearRound } = useApp();
  const r = t.ui.round;
  const { lo, hi } = useTotals();
  const [people, setPeople] = useState(1);
  const [counter, setCounter] = useState(false);
  const hasRange = round.some((l) => Array.isArray(l.item.price));
  const per = (c: number) => Math.ceil(c / people);

  return (
    <Overlay open={overlay === "round"} onClose={close} title={r.title} kind="drawer" closeLabel={r.close}>
      {round.length === 0 ? (
        <p className="py-10 text-center text-lg text-ink-soft">{r.empty}</p>
      ) : counter ? (
        <div className="py-4">
          <p className="font-hand text-4xl font-bold text-terra">{r.counterTitle}</p>
          <ul className="mt-4 space-y-4" lang="it">
            {round.map((l) => (
              <li key={l.key} className="border-b-2 border-ink/10 pb-3">
                <p className="font-display text-4xl leading-tight font-semibold">
                  {l.qty} × {l.item.it}
                </p>
                {l.note && <p className="mt-1 text-2xl text-ink-soft">{l.note}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-6 font-display text-3xl font-semibold">{range(lo, hi, lang)}</p>
          <button type="button" onClick={() => setCounter(false)} className="mt-8 min-h-12 w-full rounded-full border-2 border-ink font-bold">
            {r.close}
          </button>
        </div>
      ) : (
        <>
          <p className="rounded-2xl bg-amber/20 p-4 text-[0.95rem] font-semibold text-ink">{r.note}</p>
          <ul className="mt-5 divide-y divide-ink/10">
            {round.map((l) => {
              const name = lang === "it" ? l.item.it : l.item.en;
              return (
                <li key={l.key} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold">{name}</p>
                      <p className="text-ink-soft">{range(low(l.item.price) * l.qty, high(l.item.price) * l.qty, lang)}</p>
                    </div>
                    <button type="button" onClick={() => setQty(l.key, 0)} aria-label={fill(r.remove, { name })} className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-ink/5 hover:text-terra">
                      <Trash2 aria-hidden className="size-5" />
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Stepper
                      value={l.qty}
                      min={1}
                      onLess={() => setQty(l.key, l.qty - 1)}
                      onMore={() => setQty(l.key, l.qty + 1)}
                      lessLabel={fill(r.less, { name })}
                      moreLabel={fill(r.more, { name })}
                    />
                    <label className="sr-only" htmlFor={`note-${l.key}`}>
                      {fill(r.noteLabel, { name })}
                    </label>
                    <input
                      id={`note-${l.key}`}
                      value={l.note}
                      maxLength={60}
                      onChange={(e) => setNote(l.key, e.target.value)}
                      placeholder={r.notePh}
                      className="min-h-11 min-w-0 flex-1 rounded-full border-2 border-ink/15 bg-white px-4 text-base focus:border-terra focus:outline-none"
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 rounded-2xl bg-white p-5 ring-1 ring-ink/10">
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-bold">{r.total}</p>
              <p className="font-display text-2xl font-semibold">{range(lo, hi, lang)}</p>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 font-bold">
                <Users aria-hidden className="size-5 text-terra" />
                {r.split}
              </p>
              <div className="flex items-center gap-2">
                <Stepper
                  value={people}
                  min={1}
                  max={12}
                  onLess={() => setPeople((p) => Math.max(1, p - 1))}
                  onMore={() => setPeople((p) => Math.min(12, p + 1))}
                  lessLabel={r.fewer}
                  moreLabel={r.morePeople}
                />
                <span className="text-ink-soft">{r.people}</span>
              </div>
            </div>
            {people > 1 && (
              <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-ink/10 pt-4">
                <p className="font-bold">{r.each}</p>
                <p className="font-display text-2xl font-semibold text-terra">{range(per(lo), per(hi), lang)}</p>
              </div>
            )}
            {hasRange && <p className="mt-3 text-sm text-ink-soft">{r.range}</p>}
          </div>

          <button type="button" onClick={() => setCounter(true)} className={cx("coaster mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-canopy font-bold text-cream")}>
            <Store aria-hidden className="size-5" />
            {r.counter}
          </button>
          <p className="mt-2 text-center text-sm text-ink-soft">{r.counterHelp}</p>
          <button type="button" onClick={clearRound} className="mt-6 min-h-11 w-full rounded-full text-sm font-semibold text-ink-soft underline hover:text-terra">
            {r.clear}
          </button>
        </>
      )}
    </Overlay>
  );
}
