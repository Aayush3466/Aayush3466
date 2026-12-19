// Shared design system + helpers for the hand-written SVGs in this repo. No dependencies.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

// Warm neutrals taken from LetRelay's own tokens (src/app/globals.css), one vermilion accent,
// and a syntax palette with no purple in it. Everything else comes from the real brand colours of the tools.
export const THEMES = {
  dark: {
    name: "dark",
    bg: "#171512",
    bg2: "#1D1B18",
    panel: "#22201C",
    line: "#34302C",
    line2: "#2A2622",
    fg: "#F5F4EF",
    mid: "#D2CEC4",
    dim: "#A8A29A",
    faint: "#736E66",
    accent: "#FF6B4A",
    ok: "#4ADE80",
    shadow: "#000",
    shadowOp: 0.45,
    grain: 0.05,
    syn: { kw: "#FF8A75", type: "#7CC4FF", fn: "#FFC66D", str: "#8FD694", num: "#F2A65A", com: "#7D786F", p: "#BDB8AE", id: "#ECE8DE", ok: "#4ADE80", prompt: "#FF6B4A" },
  },
  light: {
    name: "light",
    bg: "#FBFAF7",
    bg2: "#F4F2EB",
    panel: "#FFFFFF",
    line: "#E3DFD5",
    line2: "#EDEAE1",
    fg: "#1A1917",
    mid: "#47443D",
    dim: "#78756C",
    faint: "#A9A59B",
    accent: "#E8472B",
    ok: "#16A34A",
    shadow: "#3B3529",
    shadowOp: 0.14,
    grain: 0.06,
    syn: { kw: "#C8321F", type: "#0B5CAD", fn: "#9A5B00", str: "#1F7A3A", num: "#B5520B", com: "#8A867C", p: "#5B574F", id: "#1A1917", ok: "#16A34A", prompt: "#E8472B" },
  },
};

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---- logos ----------------------------------------------------------------------------------
const ICONS = JSON.parse(readFileSync(join(ROOT, "scripts", "icons.json"), "utf8"));
// Official brand colours. `mono` ones are black/white marks, so they follow the theme's text colour.
export const BRAND = {
  typescript: "#3178C6", javascript: "#F7DF1E", python: "#3776AB", postgresql: "#4169E1", react: "#61DAFB",
  nextdotjs: "mono", tailwindcss: "#06B6D4", nodedotjs: "#5FA04E", supabase: "#3FCF8E", vercel: "mono",
  cloudflare: "#F38020", githubactions: "#2088FF", playwright: "#2EAD33", vitest: "#6E9F18", git: "#F05032",
  github: "mono", html5: "#E34F26", css3: "#1572B6", framer: "#0055FF", zod: "#3E67B1", googlegemini: "#4E8CF7",
  resend: "mono", leaflet: "#199900",
};

// draw an official logo at (x,y), `size` px square
export function logo(slug, x, y, size, k) {
  const ic = ICONS[slug];
  if (!ic) throw new Error("no icon: " + slug);
  const c = BRAND[slug] === "mono" ? k.fg : BRAND[slug];
  return `<g transform="translate(${x} ${y}) scale(${size / 24})"><path d="${ic.d}" fill="${c}"/></g>`;
}
export const iconTitle = (slug) => ICONS[slug].title;

// greedy word wrap for SVG text (no auto-wrap there); `max` is characters per line
export function wrapText(text, max, maxLines = 9) {
  const out = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if (cur && (cur + " " + w).length > max) {
      out.push(cur);
      cur = w;
    } else cur = cur ? cur + " " + w : w;
  }
  if (cur) out.push(cur);
  if (out.length > maxLines) {
    out.length = maxLines;
    out[maxLines - 1] = out[maxLines - 1].replace(/\s*\S*$/, "") + "...";
  }
  return out;
}

// the LetRelay mark in a single colour (32 x 32 grid, from brand/icon-only-512.svg)
export const mark = (x, y, size, color) =>
  `<g transform="translate(${x} ${y}) scale(${size / 32})" fill="none" stroke="${color}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10.5 12.5 16 7 21.5" opacity=".5"/><path d="M13.5 10.5 19 16l-5.5 5.5"/><circle cx="24.6" cy="16" r="2.7" fill="${color}" stroke="none"/></g>`;

// a standard panel frame: rounded card, hairline border, subtle grain
export function frame(W, H, k, inner, defs = "", { title = "", desc = "" } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<defs>${defsCommon(k)}<clipPath id="frame"><rect width="${W}" height="${H}" rx="20"/></clipPath>${defs}</defs>
<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="${k.bg}"/>${grainRect(W, H, k)}${inner}</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" stroke="${k.line}"/>
</svg>
`;
}

// ---- SMIL helpers -----------------------------------------------------------------------------------
// pts = [[seconds, value], ...]; normalised so keyTimes are strictly increasing and cover 0..dur.
export function normalize(pts, dur) {
  const p = pts.map(([t, v]) => [Math.min(Math.max(t, 0), dur), v]).sort((a, b) => a[0] - b[0]);
  if (p[0][0] > 0) p.unshift([0, p[0][1]]);
  if (p[p.length - 1][0] < dur) p.push([dur, p[p.length - 1][1]]);
  for (let i = 1; i < p.length; i++) if (p[i][0] <= p[i - 1][0]) p[i][0] = p[i - 1][0] + 0.001;
  const last = p[p.length - 1];
  if (last[0] > dur) {
    const k = dur / last[0];
    p.forEach((q) => (q[0] *= k));
  }
  return p;
}

export function anim(attr, pts, { dur, discrete = false, ease = false, transform = false, extra = "" }) {
  const p = normalize(pts, dur);
  const kt = p.map(([t]) => +(t / dur).toFixed(5)).join(";");
  const vals = p.map(([, v]) => v).join(";");
  let calc = discrete ? ' calcMode="discrete"' : "";
  if (ease && !discrete) {
    const sp = p
      .slice(1)
      .map((q, i) => (q[1] !== p[i][1] ? "0.65 0 0.35 1" : "0 0 1 1"))
      .join(";");
    calc = ` calcMode="spline" keySplines="${sp}"`;
  }
  const tag = transform ? "animateTransform" : "animate";
  const typ = transform ? ` type="${transform === true ? "translate" : transform}"` : "";
  return `<${tag} attributeName="${attr}"${typ} values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${calc}${extra}/>`;
}

// 0 -> 1 -> 0 window inside a looping timeline
export const windowPts = (start, end, { fin = 0.3, fout = 0.3, dur }) => [
  [0, 0],
  [start, 0],
  [start + fin, 1],
  [end, 1],
  [end + fout, 0],
  [dur, 0],
];

// soft drop shadow + film grain, reused by the panels
export const defsCommon = (k, id = "") => `
  <filter id="shadow${id}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="${k.shadow}" flood-opacity="${k.shadowOp}"/></filter>
  <filter id="grain${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0"/></filter>`;

export const grainRect = (w, h, k, id = "", rx = 0) =>
  `<rect width="${w}" height="${h}" rx="${rx}" filter="url(#grain${id})" opacity="${k.grain}" style="mix-blend-mode:${k.name === "dark" ? "screen" : "multiply"}"/>`;
