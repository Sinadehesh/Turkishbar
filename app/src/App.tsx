// The whole page. Rendered to static HTML at build time (entry-server.tsx)
// and brought to life in the browser (main.tsx).
import { useEffect } from "react";
import { AppProvider, useApp } from "./context";
import { cx, useChristmas } from "./lib";
import { Toast } from "./ui";
import type { PageProps } from "./types";
import { MobileNav, Navbar } from "./sections/Navbar";
import { Hero } from "./sections/Hero";
import { Vibe } from "./sections/Vibe";
import { Menu } from "./sections/Menu";
import { Study } from "./sections/Study";
import { Reviews } from "./sections/Reviews";
import { Gallery } from "./sections/Gallery";
import { Groups } from "./sections/Groups";
import { Faq } from "./sections/Faq";
import { Visit } from "./sections/Visit";
import { Footer } from "./sections/Footer";
import { A11yPanel, InfoModal, VisitDrawer } from "./sections/Panels";

const festivePhotos = {
  "it": "<div class=\"festa-stage\"><div class=\"festa-copy\"><p class=\"festa-kicker\">La festa</p><div class=\"fest-intro\"><h2 class=\"font-display\" id=\"festa-title\">Natale <em>al bar</em></h2><p class=\"fest-lead\">Il tuo angolo per un caffè o uno spritz, sotto le lucine del Parco Braccini.</p></div><div class=\"festa-controls\"><p class=\"festa-caption font-hand\" aria-live=\"polite\">Brindisi di Natale</p><div role=\"group\" aria-label=\"Foto delle feste\" class=\"festa-strip\"><button type=\"button\" aria-label=\"Brindisi di Natale\" aria-pressed=\"true\"><img src=\"/foto/natale-480.avif?v=deb86b8a43\" alt=\"\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></button><button type=\"button\" aria-label=\"Un calice per Natale\" aria-pressed=\"false\"><img src=\"/foto/natale-2-480.avif?v=b8131704dc\" alt=\"\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></button><button type=\"button\" aria-label=\"Due calici sotto l’abete\" aria-pressed=\"false\"><img src=\"/foto/natale-3-480.avif?v=0eea307519\" alt=\"\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></button><button type=\"button\" aria-label=\"Vino e birra per le feste\" aria-pressed=\"false\"><img src=\"/foto/natale-4-480.avif?v=90ea4bc52b\" alt=\"\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></button></div><a class=\"festa-skip\" href=\"#menu\">Menù completo</a></div></div><div class=\"festa-deck\"><div class=\"festa-print\" data-side=\"0\" aria-hidden=\"false\"><img src=\"/foto/natale.jpg\" alt=\"Due brindisi con vino bianco e birra davanti alla lavagna «La felicità profuma di Natale», tra rami di abete e fiocchi rossi\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div><div class=\"festa-print\" data-side=\"1\" aria-hidden=\"true\"><img src=\"/foto/natale-2.jpg\" alt=\"Un calice di vino bianco alzato davanti alla lavagna «La felicità profuma di Natale», tra rami di abete e fiocchi rossi\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div><div class=\"festa-print\" data-side=\"2\" aria-hidden=\"true\"><img src=\"/foto/natale-3.jpg\" alt=\"Due calici di vino bianco sul bancone, sotto la scritta «La felicità profuma di Natale» e i rami di abete\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div><div class=\"festa-print\" data-side=\"-1\" aria-hidden=\"true\"><img src=\"/foto/natale-4.jpg\" alt=\"Due calici di vino bianco e una birra sul bancone, davanti alla lavagna di Natale con fiocchi rossi e pigne\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div></div></div>",
  "en": "<div class=\"festa-stage\"><div class=\"festa-copy\"><p class=\"festa-kicker\">The festive season</p><div class=\"fest-intro\"><h2 class=\"font-display\" id=\"festa-title\">Christmas <em>at the bar</em></h2><p class=\"fest-lead\">Your corner for coffee or a spritz, under the lights of Parco Braccini.</p></div><div class=\"festa-controls\"><p class=\"festa-caption font-hand\" aria-live=\"polite\">A Christmas toast</p><div role=\"group\" aria-label=\"Holiday photos\" class=\"festa-strip\"><button type=\"button\" aria-label=\"A Christmas toast\" aria-pressed=\"true\"><img src=\"/foto/natale-480.avif?v=deb86b8a43\" alt=\"\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></button><button type=\"button\" aria-label=\"A glass for Christmas\" aria-pressed=\"false\"><img src=\"/foto/natale-2-480.avif?v=b8131704dc\" alt=\"\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></button><button type=\"button\" aria-label=\"Two glasses under the fir\" aria-pressed=\"false\"><img src=\"/foto/natale-3-480.avif?v=0eea307519\" alt=\"\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></button><button type=\"button\" aria-label=\"Wine and beer for the holidays\" aria-pressed=\"false\"><img src=\"/foto/natale-4-480.avif?v=90ea4bc52b\" alt=\"\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></button></div><a class=\"festa-skip\" href=\"#menu\">Full menu</a></div></div><div class=\"festa-deck\"><div class=\"festa-print\" data-side=\"0\" aria-hidden=\"false\"><img src=\"/foto/natale.jpg\" alt=\"A toast with white wine and beer in front of the chalkboard saying “La felicità profuma di Natale”, framed by fir branches and red bows\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div><div class=\"festa-print\" data-side=\"1\" aria-hidden=\"true\"><img src=\"/foto/natale-2.jpg\" alt=\"A glass of white wine raised in front of the chalkboard saying “La felicità profuma di Natale”, framed by fir branches and red bows\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div><div class=\"festa-print\" data-side=\"2\" aria-hidden=\"true\"><img src=\"/foto/natale-3.jpg\" alt=\"Two glasses of white wine on the counter, under the words “La felicità profuma di Natale” and fir branches\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div><div class=\"festa-print\" data-side=\"-1\" aria-hidden=\"true\"><img src=\"/foto/natale-4.jpg\" alt=\"Two glasses of white wine and a beer on the counter, in front of the Christmas chalkboard with red bows and pine cones\" width=\"900\" height=\"1600\" loading=\"lazy\" decoding=\"async\"></div></div></div>"
};
function Page() {
  const { christmas, lang } = useApp();
  const festive = useChristmas(christmas);
  const { reduceMotion, highContrast, textSize, overlay } = useApp();
  // Text size has to reach <html> so every rem size grows (set early by a
  // tiny script in <head> too, so the page never jumps).
  useEffect(() => {
    const h = document.documentElement.classList;
    h.toggle("lt1", textSize === 1);
    h.toggle("lt2", textSize === 2);
  }, [textSize]);
  return (
    <div className={cx(reduceMotion && "rm", highContrast && "hc")}>
      {/* While a panel is open, the page behind it cannot be reached */}
      <div {...(overlay ? { inert: true } : {})}>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <div id="drinks" dangerouslySetInnerHTML={{ __html: "<bar-drinks></bar-drinks>" }} />
        {festive && <section id="festa" aria-labelledby="festa-title" dangerouslySetInnerHTML={{ __html: festivePhotos[lang] }} />}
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
      <Toast />
      <InfoModal />
      <VisitDrawer />
      <A11yPanel />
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
