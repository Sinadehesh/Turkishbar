// Shared pieces for the two light, script-free pages (/menu/ and /recensione/):
// the site's own fonts, the tulip tea glass with rising steam, and the star.
// All motion is CSS only and switches off for people who ask for less motion.

/** @font-face rules for the site's two fonts (the hashed files Vite puts in /assets/). */
export function fontCss(fonts) {
  const face = (family, href) =>
    href ? `@font-face{font-family:"${family}";src:url(${href}) format("woff2");font-weight:100 900;font-style:normal;font-display:swap}` : "";
  return face("Fraunces Variable", fonts.display) + face("Plus Jakarta Sans Variable", fonts.sans);
}

export function fontPreload(fonts) {
  return [fonts.display, fonts.sans]
    .filter(Boolean)
    .map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`)
    .join("\n");
}

export const DISPLAY = `"Fraunces Variable",Georgia,"Times New Roman",serif`;
export const SANS = `"Plus Jakarta Sans Variable",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;

/** The tulip tea glass on its saucer, with three wisps of steam. Decorative. */
export function teaGlass(cls = "glass") {
  return `<svg class="${cls}" viewBox="0 0 120 150" aria-hidden="true" focusable="false">
<defs><linearGradient id="tea-${cls}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2683f"/><stop offset="1" stop-color="#9c2f1f"/></linearGradient>
<clipPath id="cup-${cls}"><path d="M36 52C33 70 49 80 45 98C43 108 40 115 44 124H76C80 115 77 108 75 98C71 80 87 70 84 52Z"/></clipPath></defs>
<g class="steam" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">
<path class="w1" d="M48 40C42 31 54 24 48 13"/><path class="w2" d="M60 42C54 32 66 24 60 10"/><path class="w3" d="M72 40C66 31 78 24 72 13"/></g>
<rect class="tea" x="30" y="64" width="60" height="64" fill="url(#tea-${cls})" clip-path="url(#cup-${cls})"/>
<path d="M36 52C33 70 49 80 45 98C43 108 40 115 44 124H76C80 115 77 108 75 98C71 80 87 70 84 52Z" fill="rgba(255,255,255,.08)" stroke="#f7f3eb" stroke-opacity=".85" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M41 58C40 66 45 72 47 78" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
<ellipse cx="60" cy="130" rx="44" ry="8" fill="#f2a93b"/><ellipse cx="60" cy="128" rx="30" ry="4" fill="#ffc266"/>
</svg>`;
}

export const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>`;
