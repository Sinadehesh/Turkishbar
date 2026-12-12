// Shared state: the page data, accessibility settings, which overlay is
// open and the toast message.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useStored } from "./lib";
import type { PageProps } from "./types";

export type Overlay = null | "info" | "visit" | "a11y" | "nav";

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
    }),
    [props, reduceMotion, highContrast, largeText, setA11y, overlay, open, close, toast, showToast]
  );
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
