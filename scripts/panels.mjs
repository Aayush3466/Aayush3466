import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, SANS, MONO, THEMES, esc, anim, logo, mark, frame, wrapText } from "./lib.mjs";

// ---------------------------------------------------------------------------------------------------
// Toolbox: the things I actually ship with, official logos, four columns.
// ---------------------------------------------------------------------------------------------------
export const COLUMNS = [
  { h: "LANGUAGES", items: [["typescript", "TypeScript"], ["javascript", "JavaScript"], ["python", "Python"], [null, "SQL", "SQL"], ["html5", "HTML5"], ["css3", "CSS3"]] },
  { h: "FRONT END", items: [["react", "React"], ["nextdotjs", "Next.js"], ["tailwindcss", "Tailwind CSS"], [null, "shadcn/ui", "ui"], ["framer", "Framer Motion"], ["leaflet", "Leaflet"]] },
  { h: "BACK END AND DATA", items: [["nodedotjs", "Node.js"], ["postgresql", "PostgreSQL"], ["supabase", "Supabase"], ["zod", "Zod"], ["googlegemini", "Gemini API"], ["resend", "Resend"]] },
  { h: "PLATFORM AND TOOLING", items: [["vercel", "Vercel"], ["cloudflare", "Cloudflare Workers"], ["githubactions", "GitHub Actions"], ["vitest", "Vitest"], ["playwright", "Playwright"], ["git", "Git"]] },
];

export function stack(theme) {
  const k = THEMES[theme];
  const W = 1000;
  const H = 400;
  const colW = 212;
  const gap = 24;
  const x0 = 40;
  const cols = COLUMNS.map((col, ci) => {
    const x = x0 + ci * (colW + gap);
    const rows = col.items
      .map(([slug, label, mono], ri) => {
        const y = 116 + ri * 44;
        const icon = slug
          ? logo(slug, x + 13, y + 9, 18, k)
          : `<rect x="${x + 12}" y="${y + 8}" width="20" height="20" rx="5" fill="${k.fg}"/><text x="${x + 22}" y="${y + 21.6}" text-anchor="middle" font-family="${SANS}" font-size="${mono.length > 2 ? 7.4 : 8.6}" font-weight="800" fill="${k.bg}">${mono}</text>`;
        return `<rect x="${x}" y="${y}" width="${colW}" height="36" rx="9" fill="${k.panel}" stroke="${k.line}"/>${icon}<text x="${x + 44}" y="${y + 22.6}" font-family="${SANS}" font-size="13.5" font-weight="500" fill="${k.fg}">${esc(label)}</text>`;
      })
      .join("");
    return `<rect x="${x}" y="93" width="8" height="8" rx="2" fill="${k.accent}"/><text x="${x + 16}" y="101" font-family="${MONO}" font-size="11" letter-spacing="2.2" fill="${k.dim}">${col.h}</text>${rows}`;
  }).join("");
  return frame(
    W,
    H,
    k,
    `<text x="40" y="58" font-family="${SANS}" font-size="22" font-weight="650" letter-spacing="-.4" fill="${k.fg}">Toolbox</text>
  <text x="960" y="57" text-anchor="end" font-family="${MONO}" font-size="12" fill="${k.dim}">what I actually ship with</text>
  <path d="M40 74.5H960" stroke="${k.line}"/>${cols}`,
    "",
    { title: "Toolbox", desc: "Languages, front end, back end and data, platform and tooling: TypeScript, JavaScript, Python, SQL, React, Next.js, Tailwind CSS, Node.js, PostgreSQL, Supabase, Zod, Gemini, Vercel, Cloudflare Workers, GitHub Actions, Vitest, Playwright and Git." },
  );
}

// ---------------------------------------------------------------------------------------------------
// Featured product: three real screens crossfading inside a browser frame.
// ---------------------------------------------------------------------------------------------------
export const SLIDES = [
  { img: "lab", n: "01", title: "Research labs", text: "Members, weekly updates and milestones in one place, so a supervisor sees where a lab is stuck without chasing anyone." },
  { img: "tasks", n: "02", title: "Tasks and requests", text: "Assign work, drag it across the board. People only see what involves them, enforced by Postgres policies, not by the UI." },
  { img: "tools", n: "03", title: "Free tools", text: "100+ tools that run entirely in the browser: no sign-up, no watermark, and files never leave the device." },
];

export function work(theme, { animated = true } = {}) {
  const k = THEMES[theme];
  const W = 1000;
  const H = 812;
  const T = 18;
  const WX = 40;
  const WY = 98;
  const WW = 920;
  const IMGH = Math.round(WW / 1.6);
  const BAR = 40;
  const data = (n) => `data:image/webp;base64,${readFileSync(join(ROOT, "assets", "src", n + ".webp")).toString("base64")}`;
  const op = (i) => {
    const s = i * 6;
    if (i === 0) return [[0, 1], [6, 1], [6.5, 0], [17.5, 0], [18, 1]];
    if (i === 2) return [[0, 0], [12, 0], [12.5, 1], [17.5, 1], [18, 0]];
    return [[0, 0], [s, 0], [s + 0.5, 1], [s + 6, 1], [s + 6.5, 0], [18, 0]];
  };
  const a = (i) => (animated ? anim("opacity", op(i), { dur: T }) : "");
  const imgs = SLIDES.filter((_, i) => animated || i === 0).map((s, i) => `<image href="${data(s.img)}" x="${WX + 1}" y="${WY + BAR}" width="${WW - 2}" height="${IMGH}" preserveAspectRatio="xMidYMin slice" opacity="${animated ? (i === 0 ? 1 : 0) : i === 0 ? 1 : 0}">${a(i)}</image>`).join("");
  const caps = SLIDES.map((s, i) => `<g opacity="${i === 0 ? 1 : 0}">${a(i)}
    <text x="44" y="${WY + BAR + IMGH + 50}" font-family="${MONO}" font-size="13" font-weight="700" fill="${k.accent}">${s.n}</text>
    <text x="84" y="${WY + BAR + IMGH + 51}" font-family="${SANS}" font-size="18" font-weight="650" letter-spacing="-.2" fill="${k.fg}">${esc(s.title)}</text>
    <text x="84" y="${WY + BAR + IMGH + 77}" font-family="${SANS}" font-size="14" fill="${k.dim}">${esc(s.text)}</text></g>`).join("");
  const dots = SLIDES.map((s, i) => {
    const x = 928 + i * 14;
    return `<circle cx="${x}" cy="${WY + BAR + IMGH + 45}" r="3.2" fill="${k.line}"/><circle cx="${x}" cy="${WY + BAR + IMGH + 45}" r="3.2" fill="${k.accent}" opacity="${i === 0 ? 1 : 0}">${a(i)}</circle>`;
  }).join("");
  const inner = `
  ${mark(40, 32, 28, k.fg)}
  <text x="78" y="55" font-family="${SANS}" font-size="23" letter-spacing="-.5" fill="${k.fg}"><tspan font-weight="300">Let</tspan><tspan font-weight="750">Relay</tspan></text>
  <g font-family="${MONO}" font-size="11.5" fill="${k.dim}">
    <rect x="664" y="36" width="116" height="26" rx="13" fill="none" stroke="${k.line}"/><circle cx="681" cy="49" r="3.6" fill="${k.ok}"/><text x="693" y="53.2">live product</text>
    <rect x="790" y="36" width="170" height="26" rx="13" fill="none" stroke="${k.line}"/><g transform="translate(804 42.5)" fill="none" stroke="${k.dim}" stroke-width="1.3" stroke-linecap="round"><rect x="0" y="5" width="9" height="7" rx="1.6"/><path d="M2 5V3.4A2.5 2.5 0 0 1 7 3.4V5"/></g><text x="822" y="53.2">private repository</text>
  </g>
  <g filter="url(#shadow)"><rect x="${WX}" y="${WY}" width="${WW}" height="${BAR + IMGH}" rx="12" fill="${k.panel}"/></g>
  <clipPath id="w"><rect x="${WX}" y="${WY}" width="${WW}" height="${BAR + IMGH}" rx="12"/></clipPath>
  <g clip-path="url(#w)">
    <rect x="${WX}" y="${WY}" width="${WW}" height="${BAR}" fill="${k.bg2}"/>
    <rect x="${WX}" y="${WY + BAR}" width="${WW}" height="${IMGH}" fill="#fff"/>
    ${imgs}
    <path d="M${WX} ${WY + BAR - 0.5}H${WX + WW}" stroke="${k.line}"/>
    <circle cx="${WX + 22}" cy="${WY + 20}" r="4.8" fill="${k.line}"/><circle cx="${WX + 41}" cy="${WY + 20}" r="4.8" fill="${k.line}"/><circle cx="${WX + 60}" cy="${WY + 20}" r="4.8" fill="${k.line}"/>
    <rect x="${WX + WW / 2 - 150}" y="${WY + 9}" width="300" height="23" rx="11.5" fill="${k.bg}" stroke="${k.line}"/>
    <g transform="translate(${WX + WW / 2 - 40} ${WY + 14.5})" fill="none" stroke="${k.dim}" stroke-width="1.3" stroke-linecap="round"><rect x="0" y="4.5" width="8" height="6" rx="1.4"/><path d="M1.8 4.5V3.2A2.2 2.2 0 0 1 6.2 3.2V4.5"/></g>
    <text x="${WX + WW / 2 - 26}" y="${WY + 24.6}" font-family="${MONO}" font-size="11.5" fill="${k.dim}">letrelay.com</text>
  </g>
  <rect x="${WX + 0.5}" y="${WY + 0.5}" width="${WW - 1}" height="${BAR + IMGH - 1}" rx="11.5" fill="none" stroke="${k.line}"/>
  ${caps}${dots}`;
  return frame(W, H, k, inner, "", { title: "LetRelay", desc: "Three real screens from LetRelay: a research lab page, a task board, and the free tools hub." });
}

// ---------------------------------------------------------------------------------------------------
// Numbers
// ---------------------------------------------------------------------------------------------------
export const NUMS = [
    ["160", "SQL migrations", "applied before dependent code"],
    ["1,982", "automated tests passing", "vitest, last run 18 Dec 2026"],
    ["150", "isolation checks", "run after every migration"],
    ["500+", "commits", "in 16 weeks, since 30 Aug 2026"],
];

export function numbers(theme) {
  const k = THEMES[theme];
  const W = 1000;
  const H = 176;
  const accents = theme === "dark" ? [k.accent, "#F5B84A", "#4ADE80", "#5BA8FF"] : [k.accent, "#D98E0B", "#16A34A", "#2F7DE1"];
  const items = NUMS;
  const cw = 230;
  const cols = items
    .map(([n, label, foot], i) => {
      const x = 40 + i * (cw + 13.3);
      return `${i > 0 ? `<path d="M${x - 7} 36V128" stroke="${k.line}"/>` : ""}
    <rect x="${x}" y="34" width="28" height="3" rx="1.5" fill="${accents[i]}"/>
    <text x="${x - 1}" y="88" font-family="${SANS}" font-size="46" font-weight="650" letter-spacing="-1.6" fill="${k.fg}">${n}</text>
    <text x="${x}" y="110" font-family="${SANS}" font-size="14" font-weight="600" fill="${k.mid}">${label}</text>
    <text x="${x}" y="130" font-family="${MONO}" font-size="10.5" fill="${k.faint}">${foot}</text>`;
    })
    .join("");
  return frame(W, H, k, `${cols}<text x="40" y="160" font-family="${MONO}" font-size="10.5" fill="${k.faint}">LetRelay, main branch, Dec 2026. The repository is private; the numbers are not.</text>`, "", {
    title: "LetRelay by the numbers",
    desc: "160 SQL migrations, 1,982 automated tests passing, 150 tenant-isolation checks, 500+ commits in 16 weeks.",
  });
}

// ---------------------------------------------------------------------------------------------------
// Project cards
// ---------------------------------------------------------------------------------------------------
export const CARDS = [
  {
    id: "letrelay",
    name: "LetRelay",
    status: ["live", "Live"],
    lines: ["Request desk and work hub for teams and research labs,", "with 100+ free browser tools around it."],
    tech: [["typescript", "TypeScript"], ["nextdotjs", "Next.js"], ["postgresql", "PostgreSQL"], ["cloudflare", "Workers"]],
  },
  {
    id: "no-hunger",
    name: "No_Hunger",
    status: ["code", "Open source"],
    lines: ["Surplus-food matching on a live map. Donors post, receivers", "claim, and the listing cleans itself up after the handoff."],
    tech: [["nextdotjs", "Next.js"], ["supabase", "Supabase"], ["leaflet", "Leaflet"]],
  },
  {
    id: "cartographer",
    name: "The Cartographer",
    status: ["code", "Open source"],
    lines: ["My portfolio as an explorer's map you travel. Every word is", "editable from a private studio; nothing is hard-coded."],
    tech: [["nextdotjs", "Next.js 16"], ["framer", "Framer Motion"], ["supabase", "Supabase"]],
  },
  {
    id: "spyos",
    name: "SpyOS",
    status: ["code", "Open source"],
    lines: ["Paste a competitor's URL, get a market-intelligence brief.", "The whole stack runs on free APIs."],
    tech: [["nextdotjs", "Next.js"], [null, "Groq, Llama 3.3 70B"]],
  },
];

// One card, drawn at (x0, y0) inside a combined grid. Returns the markup and its height.
function cardG(k, c, x0, y0, W, mobile) {
  const lines = mobile ? wrapText(c.lines.join(" "), 44, 4) : c.lines;
  const step = mobile ? 20 : 22;
  const descY = y0 + 84;
  const lastY = descY + (lines.length - 1) * step;
  const divY = lastY + 16;
  const chipTop = divY + 21;
  const live = c.status[0] === "live";
  const sw = c.status[1].length * 6.9 + 34;
  const sx = x0 + W - 28 - sw;
  let x = x0 + 28;
  let row = 0;
  const chips = c.tech
    .map(([slug, label]) => {
      const w = label.length * 6.9 + (slug ? 24 : 14);
      if (x + w > x0 + W - 28) {
        x = x0 + 28;
        row += 1;
      }
      const cy = chipTop + row * 26;
      const out = `${slug ? logo(slug, x, cy, 14, k) : `<circle cx="${x + 4}" cy="${cy + 7}" r="3" fill="${k.accent}"/>`}<text x="${x + (slug ? 21 : 13)}" y="${cy + 11}" font-family="${MONO}" font-size="11.5" fill="${k.dim}">${esc(label)}</text>`;
      x += w + 14;
      return out;
    })
    .join("");
  const H = Math.ceil(chipTop + (row + 1) * 26 + 14 - y0);
  const status = `<rect x="${sx}" y="${y0 + 26}" width="${sw}" height="24" rx="12" fill="none" stroke="${k.line}"/>${live ? `<circle cx="${sx + 14}" cy="${y0 + 38}" r="3.4" fill="${k.ok}"/>` : `<g transform="translate(${sx + 9} ${y0 + 32})" fill="none" stroke="${k.dim}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 2.2 1 6l2.6 3.8M8.4 2.2 11 6 8.4 9.8"/></g>`}<text x="${sx + (live ? 24 : 26)}" y="${y0 + 42.2}" font-family="${MONO}" font-size="11" fill="${k.dim}">${c.status[1]}</text>`;
  const g = `<rect x="${x0 + 0.5}" y="${y0 + 0.5}" width="${W - 1}" height="${H - 1}" rx="16" fill="${k.panel}" stroke="${k.line}"/>
<rect x="${x0 + 28}" y="${y0 + 28}" width="9" height="9" rx="2.4" fill="${k.accent}"/>
<text x="${x0 + 46}" y="${y0 + 44}" font-family="${SANS}" font-size="19" font-weight="650" letter-spacing="-.3" fill="${k.fg}">${esc(c.name)}</text>
${status}
<text font-family="${SANS}" font-size="${mobile ? 13 : 13.5}" fill="${k.dim}">${lines.map((l, i) => `<tspan x="${x0 + 28}" y="${descY + i * step}">${esc(l)}</tspan>`).join("")}</text>
<path d="M${x0 + 28} ${divY + 0.5}H${x0 + W - 28}" stroke="${k.line}"/>
${chips}`;
  return { g, H };
}

// All four projects as one transparent image: a 2x2 grid on desktop, a single column on phones.
export function projects(theme, { mobile = false } = {}) {
  const k = THEMES[theme];
  let body = "";
  let W;
  let Ht;
  if (!mobile) {
    W = 1000;
    const cw = 488;
    let y = 0;
    for (let r = 0; r < CARDS.length; r += 2) {
      let rowH = 0;
      for (let c = 0; c < 2 && r + c < CARDS.length; c++) {
        const { g, H } = cardG(k, CARDS[r + c], c * (cw + 24), y, cw, false);
        body += g;
        rowH = Math.max(rowH, H);
      }
      y += rowH + 24;
    }
    Ht = y - 24;
  } else {
    W = 360;
    let y = 0;
    for (const c of CARDS) {
      const { g, H } = cardG(k, c, 0, y, W, true);
      body += g;
      y += H + 14;
    }
    Ht = y - 14;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Ht}" width="${W}" height="${Ht}" role="img" aria-labelledby="t d">
<title id="t">Selected work</title>
<desc id="d">${esc(CARDS.map((c) => `${c.name}: ${c.lines.join(" ")} (${c.tech.map((t) => t[1]).join(", ")}).`).join(" "))}</desc>
${body}
</svg>
`;
}

// ---------------------------------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------------------------------
export const BUTTONS = [
  { id: "letrelay", label: "Visit LetRelay", w: 176, primary: true },
  { id: "tools", label: "Free tools", w: 134, primary: false },
  { id: "contact", label: "Get in touch", w: 150, primary: false },
];

export function button(theme, b) {
  const k = THEMES[theme];
  const H = 44;
  const fill = b.primary ? k.accent : k.panel;
  const stroke = b.primary ? k.accent : k.line;
  const text = b.primary ? (theme === "dark" ? "#1A1917" : "#fff") : k.fg;
  const arrow = `<path d="M${b.w - 34} 22H${b.w - 22}M${b.w - 27} 16.6 ${b.w - 21.4} 22l-5.6 5.4" fill="none" stroke="${text}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.w} ${H}" width="${b.w}" height="${H}" role="img" aria-label="${esc(b.label)}">
<rect x=".5" y=".5" width="${b.w - 1}" height="${H - 1}" rx="11" fill="${fill}" stroke="${stroke}"/>
<text x="20" y="27" font-family="${SANS}" font-size="14.5" font-weight="650" letter-spacing="-.1" fill="${text}">${esc(b.label)}</text>
${arrow}
</svg>
`;
}
