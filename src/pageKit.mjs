// Shared pieces for the light pages that stand on their own (/menu/,
// /recensione/, /club/, /loyalty/): the site's own fonts.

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

/** The menu and the card slide up over the tap page, like a sheet, where the browser can. */
export const SLIDE_IN = `@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}::view-transition-old(root){animation:none}::view-transition-new(root){animation:slide-in .42s cubic-bezier(.2,.85,.25,1)}}@keyframes slide-in{from{transform:translateY(100%)}}`;
