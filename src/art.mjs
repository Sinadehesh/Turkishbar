// Hand-built SVG artwork. Everything is generated from code so the files stay
// small and the shapes stay consistent. A fixed random seed keeps every build
// identical.

function rng(seed) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n) => Math.round(n * 10) / 10;

// Points along a hanging string between two anchors (quadratic curve).
function swag(x0, y0, x1, y1, sag) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 + sag * 2;
  const at = (t) => ({
    x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1,
    y: (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1,
  });
  return { d: `M${r1(x0)} ${r1(y0)} Q${r1(cx)} ${r1(cy)} ${r1(x1)} ${r1(y1)}`, at };
}

function bulbs(s, count, size, rand) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const p = s.at((i + 0.5) / count);
    const x = r1(p.x);
    const y = r1(p.y);
    const delay = r1(-rand() * 4);
    const dur = r1(2.6 + rand() * 2.4);
    out += `<g class="bulb" style="animation-delay:${delay}s;animation-duration:${dur}s">`;
    out += `<circle class="bulb-glow" cx="${x}" cy="${r1(y + size * 2.6)}" r="${r1(size * 4.2)}" fill="url(#lg)"/>`;
    out += `<path d="M${x} ${y}v${r1(size * 1.1)}" stroke="#050b0c" stroke-width="${r1(size * 0.5)}"/>`;
    out += `<rect x="${r1(x - size * 0.6)}" y="${r1(y + size * 1)}" width="${r1(size * 1.2)}" height="${r1(size * 0.9)}" rx="1" fill="#1a1410"/>`;
    out += `<ellipse class="bulb-core" cx="${x}" cy="${r1(y + size * 2.6)}" rx="${size}" ry="${r1(size * 1.25)}" fill="#ffe2a3"/>`;
    out += `</g>`;
  }
  return out;
}

const lightDefs = `<radialGradient id="lg"><stop offset="0" stop-color="#ffc56e" stop-opacity=".62"/><stop offset=".45" stop-color="#ffb04a" stop-opacity=".2"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>`;

// ---------- Arch frames: Italian architecture on the front ----------
// Italian round arch (arco a tutto sesto). The arch springs at S of the height:
// 0.5 on a square photo and 0.4 on a 4:5 photo give a true half circle.
export const SPRING = { hero: 0.5, tall: 0.4 };
const n3 = (v) => Math.round(v * 1000) / 1000;
// The arch in a 0..1 box (for clip paths).
function unitArch(s, cx = 0.02, cy = 0.02) {
  return `M0 ${n3(1 - cy)}V${s}A0.5 ${s} 0 0 1 1 ${s}V${n3(1 - cy)}Q1 1 ${n3(1 - cx)} 1H${cx}Q0 1 0 ${n3(1 - cy)}Z`;
}
// The same arch in a 0..100 box, grown outward by o (for the frame lines).
export function framePath(o, s) {
  const x0 = -o;
  const x1 = 100 + o;
  const b = 100 + o;
  const sp = s * 100;
  const r = 2 + o * 0.3;
  return `M${x0} ${n3(b - r)}V${sp}A${n3(50 + o)} ${n3(sp + o)} 0 0 1 ${x1} ${sp}V${n3(b - r)}Q${x1} ${b} ${n3(x1 - r)} ${b}H${n3(x0 + r)}Q${x0} ${b} ${x0} ${n3(b - r)}Z`;
}

const brassDefs = `<linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7d08a"/><stop offset=".4" stop-color="#b8742a"/><stop offset=".65" stop-color="#f4a63b"/><stop offset="1" stop-color="#8a5a22"/></linearGradient>`;
// İznik glaze for the daytime archivolt: cobalt into turquoise and back.
const iznikDefs = `<linearGradient id="iznik" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d4aa3"/><stop offset=".45" stop-color="#23a0a6"/><stop offset=".7" stop-color="#1d4aa3"/><stop offset="1" stop-color="#16255e"/></linearGradient>`;
const clipDefs = `<clipPath id="arch-clip" clipPathUnits="objectBoundingBox"><path d="${unitArch(SPRING.hero)}"/></clipPath><clipPath id="arch-clip-tall" clipPathUnits="objectBoundingBox"><path d="${unitArch(SPRING.tall)}"/></clipPath><clipPath id="arch-card" clipPathUnits="objectBoundingBox"><path d="${unitArch(0.24, 0.07, 0.045)}"/></clipPath>`;

// Shared gradients and arch shapes, placed once per page.
export function sharedDefs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${lightDefs}${brassDefs}${iznikDefs}${clipDefs}</defs></svg>`;
}

// Frame lines drawn over an arch photo: an archivolt and a pearl moulding in three tile colours
// (at night, the bar's lights as mosaic-lamp glass).
export function frameLines(spring) {
  const beads = framePath(6.4, spring);
  return `<svg class="frame-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="fl-brass" d="${framePath(3.2, spring)}"/><path class="fl-beads" d="${beads}"/><path class="fl-beads fl-b2" d="${beads}"/><path class="fl-beads fl-b3" d="${beads}"/></svg>`;
}

// Classical keystone (chiave di volta) with a small Liberty rosette.
export const keystoneSvg = `<svg class="keystone" viewBox="-20 -24 40 48" aria-hidden="true" focusable="false"><path class="ks-block" d="M-11-20H11L7.5 20H-7.5Z"/><path class="ks-panel" d="M-7.2-15.5H7.2L4.9 15.5H-4.9Z"/><g class="ks-rose">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="2" ry="4" cy="-3.6" transform="rotate(${a})"/>`).join("")}<circle class="ks-core" r="2.1"/></g></svg>`;

// Impost block (capital) where the arch springs, drawn once for the left side and mirrored in CSS.
export const impostSvg = (side) =>
  `<svg class="impost impost--${side}" viewBox="0 0 48 16" aria-hidden="true" focusable="false"><path class="im-slab" d="M0 0H48V4.5H0Z"/><path class="im-ovolo" d="M3 4.5H45C43 8.5 39.5 10 34 10H14C8.5 10 5 8.5 3 4.5Z"/><path class="im-band" d="M10 10H38V13H10Z"/><path class="im-line" d="M0 4.5H48"/></svg>`;

// Liberty floral spray (Turin's Italian Art Nouveau) for the corner above an arch.
// Drawn for the top-left corner; the right one is the same, mirrored in CSS.
function leaf(x, y, len, wid, angle) {
  return `<path class="sp-leaf" transform="translate(${x} ${y}) rotate(${angle})" d="M0 0Q${len / 2} ${-wid} ${len} 0Q${len / 2} ${wid} 0 0Z"/>`;
}
function lily(x, y, scale, angle) {
  return `<g class="sp-bloom" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path class="sp-petal" d="M0 0C-4.5-6-3.5-15 0-20C3.5-15 4.5-6 0 0Z"/><path class="sp-petal" d="M0 0C-6-1.5-13-7.5-15.5-15C-9-12.5-3.5-6.5 0 0Z"/><path class="sp-petal" d="M0 0C6-1.5 13-7.5 15.5-15C9-12.5 3.5-6.5 0 0Z"/><path class="sp-stamen" d="M0-2V-12M-2.4-2.5-4.5-11M2.4-2.5 4.5-11"/><ellipse class="sp-calyx" cx="0" cy="1.6" rx="2.8" ry="2.2"/></g>`;
}
export function spandrelSvg(side) {
  const body =
    `<path class="sp-stem" d="M8 104C12 82 20 66 34 54S60 34 82 26 100 16 108 12"/>` +
    `<path class="sp-stem sp-curl" d="M34 54C24 46 14 36 18 24C21 15 32 15 31 23C30.4 27.5 25 28 24.4 24"/>` +
    `<path class="sp-stem" d="M60 36C58 26 54 18 47 12"/>` +
    leaf(12, 88, 22, 6, -120) +
    leaf(22, 70, 20, 5.5, -40) +
    leaf(46, 44, 20, 5.5, -150) +
    leaf(74, 30, 18, 5, -55) +
    leaf(92, 20, 15, 4.5, -160) +
    lily(47, 13, 1, -30) +
    lily(18, 23, 0.7, -50) +
    `<ellipse class="sp-bud" cx="109" cy="11" rx="4.2" ry="2.4" transform="rotate(-25 109 11)"/>` +
    `<circle class="sp-dot" cx="6" cy="8" r="1.6"/><circle class="sp-dot" cx="12" cy="4" r="1.1"/><circle class="sp-dot" cx="3" cy="15" r="1.1"/>`;
  return `<svg class="spandrel spandrel--${side}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${body}</svg>`;
}

// String lights across the top of the hero.
export function lightsSvg() {
  const rand = rng(7);
  const anchors = [
    [-60, 18, 520, 52, 70],
    [520, 52, 1080, 14, 78],
    [1080, 14, 1660, 48, 72],
  ];
  let wires = "";
  let b = "";
  for (const [x0, y0, x1, y1, sag] of anchors) {
    const s = swag(x0, y0, x1, y1, sag);
    wires += `<path d="${s.d}"/>`;
    b += bulbs(s, 11, 5.4, rand);
  }
  return `<svg class="hero-lights" viewBox="0 0 1600 220" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><g fill="none" stroke="#050b0c" stroke-width="2" opacity=".85">${wires}</g>${b}</svg>`;
}

// Fireflies: small warm lights drifting slowly. Pure CSS motion, placed with a fixed seed.
export function fireflies(count, seed, yMin = 30, yMax = 95) {
  const rand = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = r1(2 + rand() * 96);
    const y = r1(yMin + rand() * (yMax - yMin));
    const size = r1(5 + rand() * 6);
    const dur = r1(9 + rand() * 10);
    const delay = r1(-rand() * dur);
    const dx = Math.round((rand() - 0.5) * 140);
    const dy = Math.round(-30 - rand() * 70);
    out += `<i style="--x:${x}%;--y:${y}%;--s:${size}px;--d:${dur}s;--dl:${delay}s;--dx:${dx}px;--dy:${dy}px"></i>`;
  }
  return `<div class="fireflies" aria-hidden="true">${out}</div>`;
}

// Sunlight through leaves: soft warm patches that drift across the section.
export function leafLight(count = 8, seed = 11) {
  const rand = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = r1(-5 + rand() * 100);
    const y = r1(-10 + rand() * 100);
    const size = Math.round(180 + rand() * 260);
    const dur = r1(14 + rand() * 14);
    const delay = r1(-rand() * dur);
    const dx = Math.round((rand() - 0.5) * 120);
    const dy = Math.round((rand() - 0.5) * 80);
    out += `<i style="--x:${x}%;--y:${y}%;--s:${size}px;--d:${dur}s;--dl:${delay}s;--dx:${dx}px;--dy:${dy}px"></i>`;
  }
  return `<div class="leaf-light" aria-hidden="true">${out}</div>`;
}

// Stars and a crescent moon.
export function skySvg() {
  const rand = rng(21);
  let stars = "";
  for (let i = 0; i < 95; i++) {
    const x = r1(rand() * 1600);
    const y = r1(rand() * 560);
    const r = r1(0.5 + rand() * 1.3);
    const o = r1(0.22 + rand() * 0.6);
    const tw = rand() < 0.25 ? ` class="star" style="animation-delay:${r1(-rand() * 6)}s"` : "";
    stars += `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"${tw}/>`;
  }
  return `<svg class="hero-sky" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><g fill="#f6ead6">${stars}</g></svg>`;
}

export function moonSvg() {
  return `<svg class="hero-moon" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><defs><radialGradient id="mg"><stop offset="0" stop-color="#f6e7c8" stop-opacity=".22"/><stop offset="1" stop-color="#f6e7c8" stop-opacity="0"/></radialGradient><mask id="mm"><rect width="120" height="120" fill="#fff"/><circle cx="72" cy="50" r="27" fill="#000"/></mask></defs><circle cx="60" cy="60" r="58" fill="url(#mg)"/><circle cx="60" cy="60" r="30" fill="#f3e3c3" mask="url(#mm)"/></svg>`;
}

function canopy(cx, cy, spreadX, spreadY, count, rmin, rmax, fill, rand) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand());
    const x = r1(cx + Math.cos(a) * spreadX * d);
    const y = r1(cy + Math.sin(a) * spreadY * d);
    const r = r1(rmin + rand() * (rmax - rmin));
    out += `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  }
  return `<g fill="${fill}">${out}</g>`;
}

function chair(x, flip) {
  const s = flip ? -1 : 1;
  const p = (dx, dy) => `${r1(x + dx * s)} ${r1(880 + dy)}`;
  return `<path d="M${p(0, -74)} Q${p(-6, -52)} ${p(2, -34)} L${p(28, -34)} M${p(3, -34)} L${p(0, 0)} M${p(26, -34)} L${p(30, 0)}" />`;
}

function table(x, glow) {
  let out = `<g class="tbl" fill="none" stroke="#06100f" stroke-width="5" stroke-linecap="round">`;
  out += chair(x - 58, false) + chair(x + 58, true);
  out += `<path d="M${x} 836 V876 M${x - 16} 879 H${x + 16}"/>`;
  out += `</g><ellipse cx="${x}" cy="834" rx="36" ry="7" fill="#081312"/>`;
  if (glow) {
    out += `<circle cx="${x - 8}" cy="822" r="22" fill="url(#lg)"/>`;
    out += `<path d="M${x - 12} 816 h8 l-1.5 11 h-5z" fill="#ff9d3a"/>`;
  }
  return out;
}

// The night scene: tree line, the kiosk with its glowing window, tables.
export function sceneSvg(label) {
  const rand = rng(11);
  let far = "";
  for (let x = -80; x <= 2480; x += 58) {
    const right = x > 1120;
    const y = right ? 700 + rand() * 60 : 812 + rand() * 26;
    const r = right ? 80 + rand() * 70 : 36 + rand() * 40;
    far += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`;
  }
  let hedge = "";
  for (let x = -40; x <= 1180; x += 46) {
    hedge += `<circle cx="${r1(x)}" cy="${r1(872 + rand() * 8)}" r="${r1(24 + rand() * 22)}"/>`;
  }
  let front = "";
  for (let x = -60; x <= 2460; x += 84) {
    front += `<circle cx="${r1(x)}" cy="${r1(1010 + rand() * 20)}" r="${r1(44 + rand() * 40)}"/>`;
  }

  // Awning stripes with a scalloped edge.
  const ax0 = 1462;
  const ax1 = 1838;
  const n = 12;
  const w = (ax1 - ax0) / n;
  let scallop = `M${ax0} 662 H${ax1} V694`;
  for (let i = 0; i < n; i++) {
    const xe = ax1 - w * (i + 1);
    scallop += ` A${r1(w / 2)} 11 0 0 1 ${r1(xe)} 694`;
  }
  scallop += " Z";
  let stripes = "";
  for (let i = 0; i < n * 2; i++) {
    stripes += `<rect x="${r1(ax0 + (i * w) / 2)}" y="660" width="${r1(w / 2 + 0.5)}" height="50" fill="${i % 2 ? "#ead9bb" : "#a8402a"}"/>`;
  }

  // Bottles on the shelf.
  let shelf = "";
  for (let i = 0; i < 9; i++) {
    const bx = 1606 + i * 17;
    const h = 22 + (i % 3) * 6;
    shelf += `<rect x="${bx}" y="${750 - h}" width="9" height="${h}" rx="3"/><rect x="${bx + 3}" y="${742 - h}" width="3" height="10"/>`;
  }

  const sL = swag(1468, 640, 1262, 470, 26);
  const sR = swag(1832, 640, 2058, 452, 24);
  const sF = swag(2058, 452, 2460, 540, 40);

  return `<svg class="hero-scene" viewBox="0 0 2400 1000" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label}" focusable="false">
<defs>
<radialGradient id="kg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35a" stop-opacity=".42"/><stop offset=".5" stop-color="#ff9a3c" stop-opacity=".12"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
<linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0a0"/><stop offset="1" stop-color="#f39236"/></linearGradient>
<linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1b1d"/><stop offset="1" stop-color="#050c0e"/></linearGradient>
<clipPath id="aw"><path d="${scallop}"/></clipPath>
</defs>
<g fill="#0c2326">${far}<rect x="-80" y="790" width="2560" height="210"/></g>
<ellipse cx="1650" cy="720" rx="760" ry="420" fill="url(#kg)"/>
<path d="M2052 900 V430 M2056 600 L1985 520 M2060 560 L2135 480" stroke="#0a1c1a" stroke-width="22" stroke-linecap="round" fill="none"/>
${canopy(2070, 360, 240, 170, 26, 90, 160, "#0f2c28", rand)}
${canopy(1960, 420, 90, 80, 8, 50, 90, "#18392f", rand)}
<path d="M1262 880 V540" stroke="#0a1c1a" stroke-width="16" stroke-linecap="round"/>
${canopy(1262, 480, 120, 90, 14, 52, 96, "#102f2a", rand)}
${canopy(1320, 500, 50, 50, 5, 34, 58, "#1b3a30", rand)}
<g fill="#0b201f">${hedge}</g>
<path d="M0 880 Q1200 868 2400 884 V1000 H0Z" fill="url(#gr)"/>
<ellipse cx="1650" cy="892" rx="460" ry="50" fill="url(#kg)"/>
<g class="kiosk">
<path d="M1500 600 H1800 L1836 640 H1464Z" fill="#132a2e"/>
<rect x="1458" y="638" width="384" height="24" rx="3" fill="#0e2124"/>
<g clip-path="url(#aw)">${stripes}<rect x="1460" y="660" width="380" height="50" fill="#0b1416" opacity=".28"/></g>
<rect x="1490" y="694" width="320" height="186" rx="4" fill="#1a3337"/>
<rect x="1518" y="710" width="264" height="112" rx="3" fill="url(#win)"/>
<g fill="#5a2a12" opacity=".5">${shelf}<rect x="1600" y="750" width="164" height="4"/><rect x="1532" y="770" width="48" height="52" rx="4"/><circle cx="1700" cy="770" r="13"/><path d="M1674 822 Q1676 790 1700 786 Q1724 790 1726 822Z"/></g>
<rect x="1518" y="710" width="264" height="112" rx="3" fill="none" stroke="#0d1d20" stroke-width="7"/>
<rect x="1504" y="820" width="292" height="12" rx="2" fill="#0d1b1e"/>
<rect x="1498" y="832" width="304" height="48" fill="#15292d"/>
<path d="M1536 836 V878 M1576 836 V878 M1616 836 V878 M1656 836 V878 M1696 836 V878 M1736 836 V878 M1776 836 V878" stroke="#0f2023" stroke-width="3"/>
<rect x="1556" y="603" width="188" height="30" rx="5" fill="#0b1a1d" stroke="#f6b25a" stroke-opacity=".55" stroke-width="1.5"/>
<text x="1650" y="624.5" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="17" letter-spacing="5" fill="#ffd690">TURKISH BAR</text>
</g>
<g fill="none" stroke="#050b0c" stroke-width="2" opacity=".85"><path d="${sL.d}"/><path d="${sR.d}"/><path d="${sF.d}"/></g>
${bulbs(sL, 6, 4.2, rand)}${bulbs(sR, 6, 4.2, rand)}${bulbs(sF, 7, 4.2, rand)}
${table(1150, true)}${table(1340, true)}${table(1990, true)}
<g fill="#040a0b">${front}</g>
</svg>`;
}

// A glass of Turkish tea on its saucer, for the "about" arch.
export function teaGlassSvg(label) {
  const glass =
    "M140 120 C142 190 168 215 168 255 C168 290 148 302 150 335 C152 366 160 382 166 388 L234 388 C240 382 248 366 250 335 C252 302 232 290 232 255 C232 215 258 190 260 120 Z";
  return `<svg class="tea-art" viewBox="0 0 400 470" role="img" aria-label="${label}" focusable="false">
<defs>
<linearGradient id="tea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2672a"/><stop offset=".55" stop-color="#b5401f"/><stop offset="1" stop-color="#7a2410"/></linearGradient>
<radialGradient id="tglow"><stop offset="0" stop-color="#ffb060" stop-opacity=".45"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>
<clipPath id="gc"><path d="${glass}"/></clipPath>
</defs>
<circle cx="200" cy="280" r="190" fill="url(#tglow)"/>
<g class="steam" fill="none" stroke="#f7efe3" stroke-width="5" stroke-linecap="round" opacity=".55">
<path d="M178 100 C164 78 192 64 178 40"/><path d="M204 94 C190 70 220 56 204 26"/><path d="M228 100 C216 80 240 68 228 46"/>
</g>
<ellipse cx="200" cy="404" rx="126" ry="24" fill="#f3e7d4"/>
<ellipse cx="200" cy="404" rx="126" ry="24" fill="none" stroke="#b5401f" stroke-width="5"/>
<ellipse cx="200" cy="402" rx="78" ry="13" fill="#e4d3b8"/>
<g clip-path="url(#gc)"><rect x="130" y="150" width="140" height="250" fill="url(#tea)"/><ellipse cx="200" cy="150" rx="62" ry="7" fill="#ee8a45"/></g>
<path d="${glass}" fill="#fff" fill-opacity=".08" stroke="#fffaf0" stroke-opacity=".8" stroke-width="3"/>
<ellipse cx="200" cy="120" rx="60" ry="8" fill="none" stroke="#fffaf0" stroke-opacity=".85" stroke-width="3"/>
<path d="M152 140 C155 190 174 220 174 252" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>
<path d="M158 318 C160 345 166 362 172 372" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>
<path d="M266 410 L330 396" stroke="#d9c8a8" stroke-width="5" stroke-linecap="round"/><ellipse cx="338" cy="394" rx="11" ry="6" fill="#d9c8a8" transform="rotate(-12 338 394)"/>
<rect x="76" y="382" width="28" height="26" rx="4" fill="#fffaf0" stroke="#e3d4ba" stroke-width="2"/>
<rect x="96" y="364" width="26" height="24" rx="4" fill="#fffaf0" stroke="#e3d4ba" stroke-width="2" transform="rotate(10 109 376)"/>
</svg>`;
}

// Small illustrations for the morning / afternoon / evening cards.
export const dayArt = [
  // Morning: espresso and a rising sun.
  `<svg viewBox="0 0 240 150" aria-hidden="true" focusable="false"><circle cx="170" cy="96" r="46" fill="#f7c56e" opacity=".9"/><circle cx="170" cy="96" r="66" fill="#f7c56e" opacity=".18"/><g fill="none" stroke="#7a3a1a" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M98 52 c-9 -12 9 -18 0 -32"/><path d="M118 52 c-9 -12 9 -18 0 -32"/></g><path d="M78 66 H142 L136 108 Q134 120 122 120 H98 Q86 120 84 108Z" fill="#fffaf0" stroke="#2a1a12" stroke-width="4" stroke-linejoin="round"/><path d="M142 74 Q164 76 160 94 Q156 106 138 104" fill="none" stroke="#2a1a12" stroke-width="4"/><ellipse cx="110" cy="68" rx="30" ry="5" fill="#5b2c14"/><ellipse cx="110" cy="128" rx="54" ry="9" fill="#fffaf0" stroke="#2a1a12" stroke-width="4"/></svg>`,
  // Afternoon: Turkish tea in the sun.
  `<svg viewBox="0 0 240 150" aria-hidden="true" focusable="false"><circle cx="64" cy="44" r="26" fill="#fff4dc" opacity=".9"/><circle cx="64" cy="44" r="44" fill="#fff4dc" opacity=".25"/><defs><clipPath id="ag"><path d="M98 34 C99 62 112 70 112 84 C112 97 102 101 103 113 C104 123 108 129 111 131 L141 131 C144 129 148 123 149 113 C150 101 140 97 140 84 C140 70 153 62 154 34Z"/></clipPath></defs><ellipse cx="126" cy="135" rx="58" ry="10" fill="#fffaf0" stroke="#a8402a" stroke-width="4"/><g clip-path="url(#ag)"><rect x="90" y="46" width="72" height="90" fill="#b5401f"/><rect x="90" y="46" width="72" height="5" fill="#e2783a"/></g><path d="M98 34 C99 62 112 70 112 84 C112 97 102 101 103 113 C104 123 108 129 111 131 L141 131 C144 129 148 123 149 113 C150 101 140 97 140 84 C140 70 153 62 154 34Z" fill="#fff" fill-opacity=".12" stroke="#2a1a12" stroke-width="4" stroke-linejoin="round"/><ellipse cx="126" cy="34" rx="28" ry="4" fill="none" stroke="#2a1a12" stroke-width="4"/><rect x="170" y="118" width="16" height="15" rx="3" fill="#fffaf0" stroke="#2a1a12" stroke-width="3"/></svg>`,
  // Evening: spritz under the lights.
  `<svg viewBox="0 0 240 150" aria-hidden="true" focusable="false"><path d="M0 14 Q120 58 240 14" fill="none" stroke="#050b0c" stroke-width="2"/>${[30, 75, 120, 165, 210]
    .map((x) => {
      const y = r1(14 + 44 * (1 - ((x - 120) / 120) ** 2) * 0.5);
      return `<circle cx="${x}" cy="${y + 10}" r="14" fill="#ffc56e" opacity=".28"/><circle cx="${x}" cy="${y + 10}" r="4.5" fill="#ffe2a3"/>`;
    })
    .join("")}<path d="M96 64 H156 Q156 104 126 108 Q96 104 96 64Z" fill="#f26a1b"/><path d="M96 64 H156 Q156 104 126 108 Q96 104 96 64Z M126 108 V136 M106 138 H146" fill="none" stroke="#f6ead6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="152" cy="64" r="15" fill="#f7a63b" stroke="#f6ead6" stroke-width="3"/><path d="M152 52 V76 M140 64 H164" stroke="#f6ead6" stroke-width="2" opacity=".7"/><circle cx="114" cy="86" r="2.5" fill="#ffd9a8"/><circle cx="130" cy="78" r="2" fill="#ffd9a8"/><circle cx="124" cy="94" r="2" fill="#ffd9a8"/></svg>`,
];

const icon = (paths) =>
  `<svg class="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const icons = {
  tree: icon('<path d="M12 21v-5"/><path d="M8 16h8a4 4 0 0 0 1.2-7.8A5 5 0 0 0 7.6 7.4 4.3 4.3 0 0 0 8 16z"/>'),
  parking: icon('<rect x="4" y="3" width="16" height="18" rx="3.5"/><path d="M10 16.5V7.5h3.2a2.7 2.7 0 0 1 0 5.4H10"/>'),
  cup: icon('<path d="M6.5 8.5h11l-1.3 11.6a1 1 0 0 1-1 .9H8.8a1 1 0 0 1-1-.9z"/><path d="M5.5 8.5h13"/><path d="M7.4 5h9.2l.9 3.5h-11z"/>'),
  card: icon('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 14.5h3"/>'),
  wifi: icon('<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.4a9.5 9.5 0 0 1 13 0"/><path d="M8.7 15.7a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19" r=".8" fill="currentColor"/>'),
  phone: icon('<path d="M6.6 3.5h2.3l1.4 4-2 1.4a12 12 0 0 0 6.8 6.8l1.4-2 4 1.4v2.3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>'),
  pin: icon('<path d="M12 21s-7-6.1-7-11.4a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.6" r="2.5"/>'),
  clock: icon('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  nav: icon('<path d="M3.5 11 20 4l-7 16.5-1.8-7.6z"/>'),
  chat: icon('<path d="M4 20l1.2-3.6A8.3 8.3 0 1 1 8 19z"/><path d="M9.2 9.3c.3 2.3 2.2 4.3 4.6 4.8l1-1.1 1.6.7-.3 1.4c-3.6.2-7.5-3.4-7.6-7l1.4-.4.7 1.6z" stroke-width="1.2"/>'),
  laptop: icon('<rect x="4.5" y="5" width="15" height="10" rx="1.5"/><path d="M2.5 18.5h19"/>'),
  book: icon('<path d="M4 5.5c2.6-1.2 5.3-1.2 8 0v14c-2.7-1.2-5.4-1.2-8 0zM12 5.5c2.6-1.2 5.3-1.2 8 0v14c-2.7-1.2-5.4-1.2-8 0z"/>'),
  star: icon('<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'),
  map: icon('<path d="M9 4.5 3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>'),
  menu: icon('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  globe: icon('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5z"/>'),
};

export const factIcons = [icons.tree, icons.parking, icons.cup, icons.card, icons.wifi];

// Tile band used as a divider between sections: Italian shapes in İznik tile colours.
export function tileDataUri() {
  // 96 x 40: Turin's porticoes. Two round arches with a lantern in each, on piers
  // that carry a majolica rosette. Glazed in İznik colours: cobalt, turquoise, bole red, emerald.
  const arch = (cx) =>
    `<path d="M${cx - 11} 35V20A11 11 0 0 1 ${cx + 11} 20V35Z" fill="#16255e"/>` +
    `<path d="M${cx - 11} 35V20A11 11 0 0 1 ${cx + 11} 20V35" fill="none" stroke="#f8f4ea" stroke-width="1"/>` +
    `<path d="M${cx - 13.5} 35V20A13.5 13.5 0 0 1 ${cx + 13.5} 20V35" fill="none" stroke="#1d4aa3" stroke-width="1.6"/>` +
    `<path d="M${cx - 1.8} 5.6H${cx + 1.8}L${cx + 1.2} 9.4H${cx - 1.2}Z" fill="#c8372d"/>` +
    `<path d="M${cx - 16} 18.6H${cx - 9.6}V20.4H${cx - 16}ZM${cx + 9.6} 18.6H${cx + 16}V20.4H${cx + 9.6}Z" fill="#c8372d"/>` +
    `<path d="M${cx} 9.4V14.2" stroke="#f2c76b" stroke-width=".6"/>` +
    `<circle cx="${cx}" cy="16" r="2.4" fill="#f4a63b" opacity=".35"/><circle cx="${cx}" cy="16" r="1.4" fill="#ffd58a"/>`;
  const rose = (cx) =>
    [45, 135, 225, 315].map((a) => `<ellipse cx="${cx}" cy="22" rx="1.1" ry="3.4" transform="rotate(${a} ${cx} 27)" fill="#23875a"/>`).join("") +
    [0, 45, 90, 135, 180, 225, 270, 315]
      .map((a) => `<ellipse cx="${cx}" cy="23.2" rx="1.6" ry="3.6" transform="rotate(${a} ${cx} 27)" fill="#c8372d" stroke="#16255e" stroke-width=".4"/>`)
      .join("") +
    `<circle cx="${cx}" cy="27" r="2.2" fill="#23a0a6"/><circle cx="${cx}" cy="27" r=".8" fill="#f8f4ea"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="40" viewBox="0 0 96 40"><rect width="96" height="40" fill="#f8f4ea"/><path d="M0 4.8H96" stroke="#23a0a6" stroke-width="1.2"/><path d="M0 35.4H96" stroke="#c8372d" stroke-width="1.4"/>${arch(24)}${arch(72)}${rose(0)}${rose(48)}${rose(96)}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0c1a1f"/><defs><clipPath id="c"><path d="M20 12 C20.5 25 27 29 27 35 C27 41 22 43 22.5 48 C23 52 25 54 26 55 L38 55 C39 54 41 52 41.5 48 C42 43 37 41 37 35 C37 29 43.5 25 44 12Z"/></clipPath></defs><g clip-path="url(#c)"><rect x="18" y="19" width="28" height="40" fill="#c4481f"/><rect x="18" y="19" width="28" height="3" fill="#f08a45"/></g><path d="M20 12 C20.5 25 27 29 27 35 C27 41 22 43 22.5 48 C23 52 25 54 26 55 L38 55 C39 54 41 52 41.5 48 C42 43 37 41 37 35 C37 29 43.5 25 44 12Z" fill="none" stroke="#f6e7cf" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="32" cy="12" rx="12" ry="2" fill="none" stroke="#f6e7cf" stroke-width="2.6"/><path d="M14 57.5 H50" stroke="#f4a63b" stroke-width="3" stroke-linecap="round"/></svg>`;
}
