// Shared state: the page data, accessibility settings, which overlay is
// open, the toast message and the "round" (the optional drinks reminder).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useStored } from "./lib";
import type { MenuItem, PageProps } from "./types";

export type Overlay = null | "info" | "visit" | "a11y" | "round" | "nav";

export interface RoundLine {
  key: string;
  item: MenuItem;
  qty: number;
  note: string;
}

interface Ctx extends PageProps {
  reduceMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  setA11y: (k: "reduceMotion" | "highContrast" | "largeText", v: boolean) => void;
  overlay: Overlay;
  open: (o: Overlay) => void;
  close: () => void;
  toast: string | null;
  showToast: (text: string) => void;
  round: RoundLine[];
  addToRound: (item: MenuItem) => void;
  setQty: (key: string, qty: number) => void;
  setNote: (key: string, note: string) => void;
  clearRound: () => void;
}

const AppCtx = createContext<Ctx | null>(null);

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside provider");
  return c;
}

export function AppProvider({ props, children }: { props: PageProps; children: ReactNode }) {
  const [reduceStored, setReduce] = useStored<boolean | null>("reduceMotion", null);
  const [highContrast, setContrast] = useStored("highContrast", false);
  const [largeText, setLarge] = useStored("largeText", false);
  // Until the visitor chooses, follow the phone or computer's own setting.
  const [systemReduce, setSystemReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReduce(mq.matches);
    const on = () => setSystemReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const reduceMotion = reduceStored ?? systemReduce;

  const setA11y = useCallback(
    (k: "reduceMotion" | "highContrast" | "largeText", v: boolean) => {
      if (k === "reduceMotion") setReduce(v);
      if (k === "highContrast") setContrast(v);
      if (k === "largeText") setLarge(v);
    },
    [setReduce, setContrast, setLarge]
  );

  // Overlays: one at a time. Focus goes back to what opened it.
  const [overlay, setOverlay] = useState<Overlay>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback((o: Overlay) => {
    opener.current = document.activeElement as HTMLElement | null;
    setOverlay(o);
  }, []);
  const close = useCallback(() => {
    setOverlay(null);
    window.setTimeout(() => opener.current?.focus?.(), 0);
  }, []);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number>(0);
  const showToast = useCallback((text: string) => {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4500);
  }, []);

  // The round lives only in memory: nothing about it is stored or sent.
  const [round, setRound] = useState<RoundLine[]>([]);
  const addToRound = useCallback((item: MenuItem) => {
    setRound((r) => {
      const key = item.it;
      const found = r.find((l) => l.key === key);
      return found ? r.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)) : [...r, { key, item, qty: 1, note: "" }];
    });
  }, []);
  const setQty = useCallback((key: string, qty: number) => {
    setRound((r) => (qty <= 0 ? r.filter((l) => l.key !== key) : r.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, 50) } : l))));
  }, []);
  const setNote = useCallback((key: string, note: string) => {
    setRound((r) => r.map((l) => (l.key === key ? { ...l, note: note.slice(0, 60) } : l)));
  }, []);
  const clearRound = useCallback(() => setRound([]), []);

  const value = useMemo<Ctx>(
    () => ({
      ...props,
      reduceMotion,
      highContrast,
      largeText,
      setA11y,
      overlay,
      open,
      close,
      toast,
      showToast,
      round,
      addToRound,
      setQty,
      setNote,
      clearRound,
    }),
    [props, reduceMotion, highContrast, largeText, setA11y, overlay, open, close, toast, showToast, round, addToRound, setQty, setNote, clearRound]
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
