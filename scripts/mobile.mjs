// Phone-width (360 px) versions of the hero and panels. GitHub serves them through
// <picture><source media="(max-width: 640px)">, so text stays readable at 1:1 instead of shrinking.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, SANS, MONO, THEMES, esc, anim, logo, mark, frame, wrapText } from "./lib.mjs";
import { COLUMNS, SLIDES, NUMS } from "./panels.mjs";

const W = 360;
const STACK = ["typescript", "javascript", "react", "nextdotjs", "postgresql", "nodedotjs", "cloudflare"];

export function heroM(theme) {
  const k = THEMES[theme];
  const H = 372;
  const tiles = STACK.map((slug, i) => {
    const x = 26 + i * 44;
    return `<rect x="${x}" y="274" width="36" height="36" rx="10" fill="${k.panel}" stroke="${k.line}"/>${logo(slug, x + 8, 282, 20, k)}`;
  }).join("");
  const defs = `<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${k.line}" stroke-width="1" opacity=".55"/></pattern>
<radialGradient id="fade" cx="70%" cy="40%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
<mask id="gm"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>`;
  const inner = `<rect width="${W}" height="${H}" fill="url(#grid)" mask="url(#gm)"/>
  <circle cx="30" cy="44" r="3.6" fill="${k.accent}"/>
  <text x="42" y="48" font-family="${MONO}" font-size="11" letter-spacing="2.6" fill="${k.dim}">FULL-STACK ENGINEER</text>
  <text x="22" y="112" font-family="${SANS}" font-size="56" font-weight="700" letter-spacing="-2" fill="${k.fg}">Aayush</text>
  <text x="22" y="166" font-family="${SANS}" font-size="56" font-weight="300" letter-spacing="-2" fill="${k.dim}">Adhikari</text>
  <rect x="26" y="184" width="36" height="3" rx="1.5" fill="${k.accent}"/>
  <text font-family="${SANS}" font-size="14" fill="${k.mid}"><tspan x="26" y="214">I build LetRelay, a request desk for</tspan><tspan x="26" y="234">teams and research labs, plus 100+ free</tspan><tspan x="26" y="254">tools that run entirely in your browser.</tspan></text>
  ${tiles}
  <circle cx="30" cy="340" r="3.4" fill="${k.ok}"/>
  <text x="44" y="344" font-family="${MONO}" font-size="11" fill="${k.dim}">building letrelay.com, solo, in public</text>`;
  return frame(W, H, k, inner, defs, {
    title: "Aayush Adhikari, full-stack engineer",
    desc: "Aayush Adhikari builds LetRelay, a request desk for teams and research labs, and 100+ free tools that run in the browser.",
  });
}

export function stackM(theme) {
  const k = THEMES[theme];
  const short = { "Cloudflare Workers": "Cloudflare" };
  const gh = 16 + 3 * 42 + 24;
  const H = 110 + 4 * gh - 24 + 28;
  const groups = COLUMNS.map((col, gi) => {
    const gy = 110 + gi * gh;
    const rows = col.items
      .map(([slug, label, mono], i) => {
        const x = 24 + (i % 2) * 160;
        const y = gy + 16 + Math.floor(i / 2) * 42;
        const icon = slug
          ? logo(slug, x + 10, y + 9, 16, k)
          : `<rect x="${x + 9}" y="${y + 8}" width="18" height="18" rx="4.5" fill="${k.fg}"/><text x="${x + 18}" y="${y + 20.4}" text-anchor="middle" font-family="${SANS}" font-size="${mono.length > 2 ? 6.6 : 7.6}" font-weight="800" fill="${k.bg}">${mono}</text>`;
        return `<rect x="${x}" y="${y}" width="152" height="34" rx="9" fill="${k.panel}" stroke="${k.line}"/>${icon}<text x="${x + 36}" y="${y + 21.4}" font-family="${SANS}" font-size="12.5" font-weight="500" fill="${k.fg}">${esc(short[label] ?? label)}</text>`;
      })
      .join("");
    return `<rect x="24" y="${gy - 8}" width="8" height="8" rx="2" fill="${k.accent}"/><text x="40" y="${gy}" font-family="${MONO}" font-size="10.5" letter-spacing="2" fill="${k.dim}">${col.h}</text>${rows}`;
  }).join("");
  const inner = `<text x="24" y="52" font-family="${SANS}" font-size="22" font-weight="650" letter-spacing="-.4" fill="${k.fg}">Toolbox</text>
  <text x="24" y="74" font-family="${MONO}" font-size="11" fill="${k.dim}">what I actually ship with</text>
  <path d="M24 88.5H${W - 24}" stroke="${k.line}"/>${groups}`;
  return frame(W, H, k, inner, "", {
    title: "Toolbox",
    desc: "Languages: TypeScript, JavaScript, Python, SQL, HTML5, CSS3. Front end: React, Next.js, Tailwind CSS, shadcn/ui, Framer Motion, Leaflet. Back end and data: Node.js, PostgreSQL, Supabase, Zod, Gemini API, Resend. Platform and tooling: Vercel, Cloudflare Workers, GitHub Actions, Vitest, Playwright, Git.",
  });
}

export function numbersM(theme) {
  const k = THEMES[theme];
  const accents = theme === "dark" ? [k.accent, "#F5B84A", "#4ADE80", "#5BA8FF"] : [k.accent, "#D98E0B", "#16A34A", "#2F7DE1"];
  const cells = NUMS.map(([n, label, foot], i) => {
    const x = 24 + (i % 2) * 168;
    const y = 28 + Math.floor(i / 2) * 128;
    const f = wrapText(foot, 22, 2);
    return `<rect x="${x}" y="${y}" width="28" height="3" rx="1.5" fill="${accents[i]}"/>
    <text x="${x - 1}" y="${y + 50}" font-family="${SANS}" font-size="38" font-weight="650" letter-spacing="-1.3" fill="${k.fg}">${n}</text>
    <text x="${x}" y="${y + 72}" font-family="${SANS}" font-size="13" font-weight="600" fill="${k.mid}">${label}</text>
    <text font-family="${MONO}" font-size="10.5" fill="${k.faint}">${f.map((l, j) => `<tspan x="${x}" y="${y + 90 + j * 14}">${esc(l)}</tspan>`).join("")}</text>`;
  }).join("");
  const note = wrapText("LetRelay, main branch, Dec 2026. The repository is private; the numbers are not.", 52, 2);
  const inner = `${cells}<path d="M${24 + 158} 40V248" stroke="${k.line}"/>
  <text font-family="${MONO}" font-size="10" fill="${k.faint}">${note.map((l, j) => `<tspan x="24" y="${296 + j * 14}">${esc(l)}</tspan>`).join("")}</text>`;
  return frame(W, 330, k, inner, "", {
    title: "LetRelay by the numbers",
    desc: "160 SQL migrations, 1,982 automated tests passing, 150 tenant-isolation checks, 500+ commits in 16 weeks.",
  });
}

export function workM(theme, { animated = true } = {}) {
  const k = THEMES[theme];
  const T = 18;
  const FX = 20;
  const FY = 96;
  const FW = 320;
  const BAR = 28;
  const IMGH = 200;
  const y0 = FY + BAR + IMGH;
  const data = (n) => `data:image/webp;base64,${readFileSync(join(ROOT, "assets", "src", n + ".webp")).toString("base64")}`;
  const op = (i) => {
    const s = i * 6;
    if (i === 0) return [[0, 1], [6, 1], [6.5, 0], [17.5, 0], [18, 1]];
    if (i === 2) return [[0, 0], [12, 0], [12.5, 1], [17.5, 1], [18, 0]];
    return [[0, 0], [s, 0], [s + 0.5, 1], [s + 6, 1], [s + 6.5, 0], [18, 0]];
  };
  const a = (i) => (animated ? anim("opacity", op(i), { dur: T }) : "");
  const slides = SLIDES.filter((_, i) => animated || i === 0);
  const imgs = slides.map((s, i) => `<image href="${data(s.img)}" x="${FX + 1}" y="${FY + BAR}" width="${FW - 2}" height="${IMGH}" preserveAspectRatio="xMidYMin slice" opacity="${i === 0 ? 1 : 0}">${a(i)}</image>`).join("");
  const caps = SLIDES.filter((_, i) => animated || i === 0)
    .map((s, i) => {
      const lines = wrapText(s.text, 46, 3);
      return `<g opacity="${i === 0 ? 1 : 0}">${a(i)}
    <text x="24" y="${y0 + 36}" font-family="${MONO}" font-size="12" font-weight="700" fill="${k.accent}">${s.n}</text>
    <text x="52" y="${y0 + 37}" font-family="${SANS}" font-size="16" font-weight="650" letter-spacing="-.2" fill="${k.fg}">${esc(s.title)}</text>
    <text font-family="${SANS}" font-size="13" fill="${k.dim}">${lines.map((l, j) => `<tspan x="24" y="${y0 + 64 + j * 19}">${esc(l)}</tspan>`).join("")}</text></g>`;
    })
    .join("");
  const dots = SLIDES.map((s, i) => {
    const x = 296 + i * 12;
    return `<circle cx="${x}" cy="${y0 + 32}" r="3" fill="${k.line}"/><circle cx="${x}" cy="${y0 + 32}" r="3" fill="${k.accent}" opacity="${i === 0 ? 1 : 0}">${a(i)}</circle>`;
  }).join("");
  const H = y0 + 64 + 3 * 19 + 18;
  const inner = `
  ${mark(24, 28, 22, k.fg)}
  <text x="54" y="46" font-family="${SANS}" font-size="20" letter-spacing="-.4" fill="${k.fg}"><tspan font-weight="300">Let</tspan><tspan font-weight="750">Relay</tspan></text>
  <circle cx="28" cy="76" r="3.4" fill="${k.ok}"/>
  <text x="38" y="80" font-family="${MONO}" font-size="10.5" fill="${k.dim}">live product, private repository</text>
  <g filter="url(#shadow)"><rect x="${FX}" y="${FY}" width="${FW}" height="${BAR + IMGH}" rx="10" fill="${k.panel}"/></g>
  <clipPath id="w"><rect x="${FX}" y="${FY}" width="${FW}" height="${BAR + IMGH}" rx="10"/></clipPath>
  <g clip-path="url(#w)">
    <rect x="${FX}" y="${FY}" width="${FW}" height="${BAR}" fill="${k.bg2}"/>
    <rect x="${FX}" y="${FY + BAR}" width="${FW}" height="${IMGH}" fill="#fff"/>
    ${imgs}
    <path d="M${FX} ${FY + BAR - 0.5}H${FX + FW}" stroke="${k.line}"/>
    <circle cx="${FX + 14}" cy="${FY + 14}" r="3.6" fill="${k.line}"/><circle cx="${FX + 28}" cy="${FY + 14}" r="3.6" fill="${k.line}"/><circle cx="${FX + 42}" cy="${FY + 14}" r="3.6" fill="${k.line}"/>
    <rect x="${FX + 90}" y="${FY + 6}" width="140" height="17" rx="8.5" fill="${k.bg}" stroke="${k.line}"/>
    <text x="${FX + 160}" y="${FY + 18}" text-anchor="middle" font-family="${MONO}" font-size="10" fill="${k.dim}">letrelay.com</text>
  </g>
  <rect x="${FX + 0.5}" y="${FY + 0.5}" width="${FW - 1}" height="${BAR + IMGH - 1}" rx="9.5" fill="none" stroke="${k.line}"/>
  ${caps}${dots}`;
  return frame(W, H, k, inner, "", { title: "LetRelay", desc: "Three real screens from LetRelay: a research lab page, a task board, and the free tools hub." });
}
