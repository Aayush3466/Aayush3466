import { SANS, MONO, THEMES, esc, anim, windowPts, logo, defsCommon, grainRect } from "./lib.mjs";

// Hero: name + pitch on the left, an editor window on the right that types three short
// snippets taken from how LetRelay is built. `animated: false` is the frozen version used
// for people who prefer reduced motion.

const W = 1000;
const H = 452;
const EX = 452;
const EY = 96;
const EW = 492;
const EH = 300;
const BAR = 40; // title bar
const STATUS = 30;
const FS = 12.5;
const CW = FS * 0.6;
const LH = 24;
const CODE_X = EX + 54;
const BASE_Y = EY + BAR + 30;

const SNIPPETS = [
  {
    tab: "classify.ts",
    lang: "TypeScript",
    lines: [
      { t: "[[kw:export async function]] [[fn:submit]][[p:(]]req[[p::]] [[type:Request]][[p:) {]]" },
      { t: "  [[kw:const]] saved [[p:=]] [[kw:await]] db.[[fn:insert]][[p:(]]req[[p:);]]" },
      { t: "  [[com:// the model is a helper, never a dependency]]" },
      { t: "  [[kw:const]] hint [[p:=]] [[kw:await]] [[fn:classify]][[p:(]]req[[p:).]][[fn:catch]][[p:(() => ]][[kw:null]][[p:);]]" },
      { t: "  [[kw:if]] [[p:(]]hint[[p:)]] [[kw:await]] db.[[fn:suggest]][[p:(]]saved.id[[p:,]] hint[[p:);]]" },
      { t: "  [[kw:return]] saved[[p:;]]" },
      { t: "[[p:}]]" },
    ],
  },
  {
    tab: "policy.sql",
    lang: "SQL",
    lines: [
      { t: "[[kw:alter table]] tasks [[kw:enable row level security]][[p:;]]" },
      { t: "" },
      { t: "[[kw:create policy]] tasks_select [[kw:on]] tasks" },
      { t: "  [[kw:for select using]] [[p:(]]" },
      { t: "    [[fn:is_member]][[p:(]]organization_id[[p:)]]" },
      { t: "  [[p:);]]" },
      { t: "[[com:-- the UI hides buttons. The database is the lock.]]" },
    ],
  },
  {
    tab: "terminal",
    lang: "Shell",
    lines: [
      { t: "[[prompt:$]] npm run security:check" },
      { t: "[[ok:✓]] 150 / 150 tenant-isolation checks passed", instant: true },
      { t: "", instant: true },
      { t: "[[prompt:$]] npm run cf:build" },
      { t: "[[ok:✓]] built for Cloudflare Workers · secret scan clean", instant: true },
      { t: "", instant: true },
      { t: "[[prompt:$]] " },
    ],
  },
];

const STACK = ["typescript", "javascript", "react", "nextdotjs", "postgresql", "nodedotjs", "cloudflare"];

function spans(markup) {
  const out = [];
  let last = 0;
  for (const m of markup.matchAll(/\[\[(\w+):(.*?)\]\]/g)) {
    if (m.index > last) out.push(["id", markup.slice(last, m.index)]);
    out.push([m[1], m[2]]);
    last = m.index + m[0].length;
  }
  if (last < markup.length) out.push(["id", markup.slice(last)]);
  return out;
}
const plain = (markup) => spans(markup).map(([, s]) => s).join("");

export function hero({ theme = "dark", animated = true } = {}) {
  const k = THEMES[theme];
  const a = (...args) => (animated ? anim(...args) : "");
  const colorOf = (role) => k.syn[role] ?? k.syn.id;

  // ---- timeline -------------------------------------------------------------------------------
  const PER = 0.017;
  const GAP = 0.16;
  const LEAD = 0.45;
  const HOLD = 3.1;
  const FADE = 0.45;
  let cursor = 0;
  const plan = SNIPPETS.map((sn) => {
    const start = cursor;
    let t = start + LEAD;
    const lines = sn.lines.map((ln) => {
      const n = plain(ln.t).length;
      const s0 = t;
      const dur = ln.instant ? 0.05 : n * PER;
      t = s0 + dur + (n === 0 ? 0.02 : GAP);
      return { ...ln, n, s0, dur };
    });
    const typeEnd = t;
    const end = typeEnd + HOLD;
    cursor = end + FADE;
    return { ...sn, lines, start, typeEnd, end };
  });
  const TL = +cursor.toFixed(3);
  const dur = { dur: TL };

  // ---- code layers --------------------------------------------------------------------------------
  const layers = plan
    .map((sn, si) => {
      const lineEls = sn.lines
        .map((ln, li) => {
          if (ln.n === 0) return "";
          const y = BASE_Y + li * LH;
          const text = `<text x="${CODE_X}" y="${y}" xml:space="preserve" style="white-space:pre" font-family="${MONO}" font-size="${FS}" textLength="${(ln.n * CW).toFixed(1)}" lengthAdjust="spacing">${spans(ln.t)
            .map(([role, s]) => `<tspan fill="${colorOf(role)}">${esc(s)}</tspan>`)
            .join("")}</text>`;
          if (!animated) return text;
          const widths = [[0, 0]];
          if (ln.instant) widths.push([ln.s0, 0], [ln.s0 + 0.001, +(ln.n * CW).toFixed(1)]);
          else for (let c = 0; c <= ln.n; c++) widths.push([ln.s0 + c * PER, +(c * CW).toFixed(1)]);
          return `<clipPath id="c${si}_${li}"><rect x="${CODE_X - 1}" y="${y - 17}" width="0" height="24">${anim("width", widths, { ...dur, discrete: true })}</rect></clipPath><g clip-path="url(#c${si}_${li})">${text}</g>`;
        })
        .join("");
      if (!animated) return si === 0 ? lineEls : "";
      // caret follows the typing
      const cx = [[0, CODE_X]];
      const cy = [[0, BASE_Y - 13]];
      sn.lines.forEach((ln, li) => {
        const y = BASE_Y + li * LH - 13;
        cy.push([ln.s0, y]);
        cx.push([ln.s0, CODE_X]);
        if (ln.instant) cx.push([ln.s0 + 0.001, CODE_X + ln.n * CW]);
        else for (let c = 1; c <= ln.n; c++) cx.push([ln.s0 + c * PER, +(CODE_X + c * CW).toFixed(1)]);
      });
      const blink = [[0, 1], [sn.typeEnd, 1]];
      for (let b = 0; sn.typeEnd + b * 0.55 < sn.end; b++) blink.push([sn.typeEnd + b * 0.55, b % 2 === 0 ? 1 : 0.1]);
      const caret = `<rect x="${CODE_X}" y="${BASE_Y - 13}" width="1.8" height="17" fill="${k.accent}">${anim("x", cx, { ...dur, discrete: true })}${anim("y", cy, { ...dur, discrete: true })}${anim("opacity", blink, { ...dur, discrete: true })}</rect>`;
      const win = windowPts(sn.start, sn.end, { fin: 0.2, fout: FADE, dur: TL });
      return `<g opacity="0">${anim("opacity", win, dur)}${lineEls}${caret}</g>`;
    })
    .join("\n");

  // line numbers (static)
  const nums = Array.from({ length: 7 }, (_, i) => `<text x="${EX + 40}" y="${BASE_Y + i * LH}" text-anchor="end" font-family="${MONO}" font-size="${FS - 1}" fill="${k.faint}">${i + 1}</text>`).join("");

  // tabs + status language
  const tabX = [EX + 92, EX + 200, EX + 306];
  const tabs = plan
    .map((sn, i) => {
      const w = sn.tab.length * 7.2;
      const act = windowPts(sn.start, sn.end, { fin: 0.2, fout: 0.3, dur: TL });
      const isFirst = i === 0;
      return `<text x="${tabX[i]}" y="${EY + 24}" font-family="${MONO}" font-size="12" fill="${isFirst && !animated ? k.fg : k.dim}">${sn.tab}</text>
      ${animated ? `<text x="${tabX[i]}" y="${EY + 24}" font-family="${MONO}" font-size="12" fill="${k.fg}" opacity="0">${sn.tab}${anim("opacity", act, dur)}</text><rect x="${tabX[i]}" y="${EY + BAR - 2}" width="${w.toFixed(1)}" height="2" rx="1" fill="${k.accent}" opacity="0">${anim("opacity", act, dur)}</rect>` : isFirst ? `<rect x="${tabX[i]}" y="${EY + BAR - 2}" width="${w.toFixed(1)}" height="2" rx="1" fill="${k.accent}"/>` : ""}`;
    })
    .join("");
  const langs = plan
    .map((sn, i) => `<text x="${EX + EW - 112}" y="${EY + EH - 11}" text-anchor="end" font-family="${MONO}" font-size="11" fill="${k.dim}" opacity="${!animated && i === 0 ? 1 : 0}">${sn.lang}${a("opacity", windowPts(sn.start, sn.end, { fin: 0.2, fout: 0.3, dur: TL }), dur)}</text>`)
    .join("");

  // stack row
  const stack = STACK.map((slug, i) => {
    const x = 56 + i * 52;
    return `<rect x="${x}" y="352" width="42" height="42" rx="11" fill="${k.panel}" stroke="${k.line}"/>${logo(slug, x + 10, 362, 22, k)}`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Aayush Adhikari, full-stack engineer</title>
<desc id="d">Aayush Adhikari builds LetRelay, a request desk for teams and research labs, and 100+ free tools that run in the browser. An editor window types short snippets from the project: an AI helper that never blocks saving, a row-level-security policy, and the isolation and Workers build checks.</desc>
<defs>
  ${defsCommon(k)}
  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${k.line}" stroke-width="1" opacity=".55"/></pattern>
  <radialGradient id="fade" cx="62%" cy="46%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
  <mask id="gridmask"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
  <clipPath id="frame"><rect width="${W}" height="${H}" rx="20"/></clipPath>
  <clipPath id="win"><rect x="${EX}" y="${EY}" width="${EW}" height="${EH}" rx="12"/></clipPath>
</defs>

<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="${k.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#grid)" mask="url(#gridmask)"/>
  ${grainRect(W, H, k)}

  <!-- left column -->
  <circle cx="60" cy="80" r="4" fill="${k.accent}"/>
  <text x="74" y="84.5" font-family="${MONO}" font-size="12" letter-spacing="2.8" fill="${k.dim}">FULL-STACK ENGINEER</text>
  <text x="54" y="160" font-family="${SANS}" font-size="68" font-weight="700" letter-spacing="-2.4" fill="${k.fg}">Aayush</text>
  <text x="54" y="228" font-family="${SANS}" font-size="68" font-weight="300" letter-spacing="-2.4" fill="${k.dim}">Adhikari</text>
  <rect x="58" y="250" width="40" height="3" rx="1.5" fill="${k.accent}"/>
  <text font-family="${SANS}" font-size="15.5" fill="${k.mid}"><tspan x="56" y="284">I build LetRelay, a request desk for teams and</tspan><tspan x="56" y="307">research labs, plus 100+ free tools that run</tspan><tspan x="56" y="330">entirely in your browser.</tspan></text>
  ${stack}
  <circle cx="60" cy="424" r="3.6" fill="${k.ok}"/>
  ${animated ? `<circle cx="60" cy="424" r="3.6" fill="none" stroke="${k.ok}" stroke-width="1.5" opacity="0">${anim("r", [[0, 3.6], [2.6, 11]], { dur: 2.6 })}${anim("opacity", [[0, 0.8], [2.6, 0]], { dur: 2.6 })}</circle>` : ""}
  <text x="74" y="428" font-family="${MONO}" font-size="12" fill="${k.dim}">building letrelay.com, solo, in public</text>

  <!-- editor -->
  <g filter="url(#shadow)"><rect x="${EX}" y="${EY}" width="${EW}" height="${EH}" rx="12" fill="${k.panel}"/></g>
  <g clip-path="url(#win)">
    <rect x="${EX}" y="${EY}" width="${EW}" height="${EH}" fill="${k.panel}"/>
    <rect x="${EX}" y="${EY}" width="${EW}" height="${BAR}" fill="${k.bg2}"/>
    <path d="M${EX} ${EY + BAR - 0.5}H${EX + EW}" stroke="${k.line}"/>
    <circle cx="${EX + 22}" cy="${EY + 20}" r="4.5" fill="${k.line}"/><circle cx="${EX + 40}" cy="${EY + 20}" r="4.5" fill="${k.line}"/><circle cx="${EX + 58}" cy="${EY + 20}" r="4.5" fill="${k.line}"/>
    ${tabs}
    <path d="M${EX + 48} ${EY + BAR}V${EY + EH - STATUS}" stroke="${k.line2}"/>
    ${nums}
    ${layers}
    <rect x="${EX}" y="${EY + EH - STATUS}" width="${EW}" height="${STATUS}" fill="${k.bg2}"/>
    <path d="M${EX} ${EY + EH - STATUS + 0.5}H${EX + EW}" stroke="${k.line}"/>
    <g transform="translate(${EX + 18} ${EY + EH - 20})" fill="none" stroke="${k.dim}" stroke-width="1.4" stroke-linecap="round"><circle cx="2" cy="2" r="1.8"/><circle cx="2" cy="10" r="1.8"/><circle cx="9" cy="3.5" r="1.8"/><path d="M2 3.8V8.2M9 5.3C9 8 2 6.5 2 8.2"/></g>
    <text x="${EX + 36}" y="${EY + EH - 11}" font-family="${MONO}" font-size="11" fill="${k.dim}">main</text>
    ${langs}
    <text x="${EX + EW - 18}" y="${EY + EH - 11}" text-anchor="end" font-family="${MONO}" font-size="11" fill="${k.faint}">UTF-8   LF</text>
  </g>
  <rect x="${EX + 0.5}" y="${EY + 0.5}" width="${EW - 1}" height="${EH - 1}" rx="11.5" fill="none" stroke="${k.line}"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="19.5" fill="none" stroke="${k.line}"/>
</svg>
`;
}
