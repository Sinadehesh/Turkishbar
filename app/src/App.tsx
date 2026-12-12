// The whole page. Rendered to static HTML at build time (entry-server.tsx)
// and brought to life in the browser (main.tsx).
import { useEffect } from "react";
import { AppProvider, useApp } from "./context";
import { cx } from "./lib";
import { Toast } from "./ui";
import type { PageProps } from "./types";
import { MobileNav, Navbar } from "./sections/Navbar";
import { Hero } from "./sections/Hero";
import { Vibe } from "./sections/Vibe";
import { Menu } from "./sections/Menu";
import { RoundDrawer, RoundPill } from "./sections/Round";
import { Study } from "./sections/Study";
import { Reviews } from "./sections/Reviews";
import { Gallery } from "./sections/Gallery";
import { Groups } from "./sections/Groups";
import { Faq } from "./sections/Faq";
import { Visit } from "./sections/Visit";
import { Footer } from "./sections/Footer";
import { A11yPanel, InfoModal, VisitDrawer } from "./sections/Panels";

function Page() {
  const { reduceMotion, highContrast, largeText, overlay } = useApp();
  // Larger text has to reach <html> so rem sizes grow too.
  useEffect(() => {
    document.documentElement.classList.toggle("lt", largeText);
  }, [largeText]);
  return (
    <div className={cx(reduceMotion && "rm", highContrast && "hc", largeText && "lt")}>
      {/* While a panel is open, the page behind it cannot be reached */}
      <div {...(overlay ? { inert: true } : {})}>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Vibe />
        <Menu />
        <Study />
        <Reviews />
        <Gallery />
        <Groups />
        <Faq />
        <Visit />
      </main>
      <Footer />
      </div>
      <MobileNav />
      <RoundPill />
      <Toast />
      <InfoModal />
      <VisitDrawer />
      <A11yPanel />
      <RoundDrawer />
    </div>
  );
}

export function App({ props }: { props: PageProps }) {
  return (
    <AppProvider props={props}>
      <Page />
    </AppProvider>
  );
}
