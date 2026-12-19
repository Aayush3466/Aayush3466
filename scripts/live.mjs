// Reads letrelay.com's PUBLIC sitemap and blog feed, then rewrites:
//   assets/live.dark.svg, assets/live.light.svg   (the "live" strip)
//   the block between <!--LATEST:START--> and <!--LATEST:END--> in README.md
// Run by .github/workflows/live.yml once a day. It only writes when every fetch succeeded,
// so an outage never shows up on this profile as a false "down".
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, SANS, MONO, THEMES, esc, anim, frame, wrapText } from "./lib.mjs";

const SITE = "https://www.letrelay.com";
const UA = "Aayush3466-profile-sync (+https://github.com/Aayush3466/Aayush3466)";

async function get(path) {
  const res = await fetch(SITE + path, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.text();
}

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&#x27;/g, "'").trim();

const fmt = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const [sitemap, rss] = await Promise.all([get("/sitemap.xml"), get("/blog/rss.xml")]);
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(decode(m[1])).pathname);
const tools = paths.filter((p) => /^\/tools\/./.test(p)).length; // every page under /tools, same count the site shows
const articles = paths.filter((p) => /^\/blog\/[^/]+\/?$/.test(p)).length;
const posts = [...rss.matchAll(/<item>([\s\S]*?)<\/item>/g)]
  .map((m) => ({
    title: decode(/<title>([\s\S]*?)<\/title>/.exec(m[1])?.[1] ?? ""),
    link: decode(/<link>([\s\S]*?)<\/link>/.exec(m[1])?.[1] ?? ""),
    date: new Date(/<pubDate>([\s\S]*?)<\/pubDate>/.exec(m[1])?.[1] ?? ""),
  }))
  .filter((p) => p.title && p.link.startsWith(SITE) && !Number.isNaN(+p.date))
  .sort((a, b) => b.date - a.date)
  .slice(0, 3);

if (tools < 50 || articles < 20 || posts.length < 1) throw new Error(`implausible result: tools=${tools} articles=${articles} posts=${posts.length}`);
const today = fmt(new Date());

// ---- the strip ----------------------------------------------------------------------------------
function wrap(text, max, lines) {
  const words = text.split(" ");
  const out = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max) {
      out.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  out.push(cur);
  if (out.length > lines) {
    out.length = lines;
    out[lines - 1] = out[lines - 1].replace(/\s*\S*$/, "") + "...";
  }
  return out;
}

function strip(theme) {
  const k = THEMES[theme];
  const W = 1000;
  const H = 132;
  const latest = posts[0];
  const lines = wrap(latest.title, 40, 2);
  const inner = `
  <circle cx="44" cy="42" r="4" fill="${k.ok}"/>
  <circle cx="44" cy="42" r="4" fill="none" stroke="${k.ok}" stroke-width="1.5" opacity="0">${anim("r", [[0, 4], [2.6, 12]], { dur: 2.6 })}${anim("opacity", [[0, 0.8], [2.6, 0]], { dur: 2.6 })}</circle>
  <text x="58" y="46" font-family="${MONO}" font-size="11" letter-spacing="2.2" fill="${k.dim}">LIVE FROM LETRELAY.COM</text>
  <text x="40" y="82" font-family="${SANS}" font-size="14" fill="${k.mid}">Last seen up</text>
  <text x="40" y="104" font-family="${SANS}" font-size="16" font-weight="650" fill="${k.fg}">${today}</text>

  <path d="M276 30V102" stroke="${k.line}"/>
  <text x="304" y="86" font-family="${SANS}" font-size="44" font-weight="650" letter-spacing="-1.4" fill="${k.fg}">${tools}</text>
  <text x="305" y="106" font-family="${MONO}" font-size="11.5" fill="${k.dim}">tool pages</text>
  <text x="438" y="86" font-family="${SANS}" font-size="44" font-weight="650" letter-spacing="-1.4" fill="${k.fg}">${articles}</text>
  <text x="439" y="106" font-family="${MONO}" font-size="11.5" fill="${k.dim}">articles</text>

  <path d="M548 30V102" stroke="${k.line}"/>
  <rect x="574" y="36" width="8" height="8" rx="2" fill="${k.accent}"/>
  <text x="590" y="44" font-family="${MONO}" font-size="11" letter-spacing="2.2" fill="${k.dim}">LATEST ARTICLE</text>
  <text font-family="${SANS}" font-size="15" font-weight="600" fill="${k.fg}">${lines.map((l, i) => `<tspan x="574" y="${68 + i * 20}">${esc(l)}</tspan>`).join("")}</text>
  <text x="574" y="${68 + lines.length * 20 + 6}" font-family="${MONO}" font-size="11" fill="${k.faint}">${fmt(latest.date)}</text>`;
  return frame(W, H, k, inner, "", {
    title: "Live from letrelay.com",
    desc: `Last seen up ${today}. ${tools} tool pages, ${articles} articles. Latest article: ${latest.title}.`,
  });
}

function stripM(theme) {
  const k = THEMES[theme];
  const latest = posts[0];
  const lines = wrapText(latest.title, 34, 3);
  const dateY = 232 + (lines.length - 1) * 21 + 24;
  const H = dateY + 24;
  const inner = `
  <circle cx="30" cy="36" r="4" fill="${k.ok}"/>
  <circle cx="30" cy="36" r="4" fill="none" stroke="${k.ok}" stroke-width="1.5" opacity="0">${anim("r", [[0, 4], [2.6, 12]], { dur: 2.6 })}${anim("opacity", [[0, 0.8], [2.6, 0]], { dur: 2.6 })}</circle>
  <text x="44" y="40" font-family="${MONO}" font-size="11" letter-spacing="2.2" fill="${k.dim}">LIVE FROM LETRELAY.COM</text>
  <text x="24" y="74" font-family="${SANS}" font-size="14" fill="${k.mid}">Last seen up <tspan font-weight="650" fill="${k.fg}">${today}</tspan></text>
  <path d="M24 94.5H336" stroke="${k.line}"/>
  <text x="24" y="146" font-family="${SANS}" font-size="42" font-weight="650" letter-spacing="-1.4" fill="${k.fg}">${tools}</text>
  <text x="25" y="166" font-family="${MONO}" font-size="11" fill="${k.dim}">tool pages</text>
  <text x="196" y="146" font-family="${SANS}" font-size="42" font-weight="650" letter-spacing="-1.4" fill="${k.fg}">${articles}</text>
  <text x="197" y="166" font-family="${MONO}" font-size="11" fill="${k.dim}">articles</text>
  <path d="M24 188.5H336" stroke="${k.line}"/>
  <rect x="24" y="200" width="8" height="8" rx="2" fill="${k.accent}"/>
  <text x="40" y="208" font-family="${MONO}" font-size="11" letter-spacing="2.2" fill="${k.dim}">LATEST ARTICLE</text>
  <text font-family="${SANS}" font-size="15" font-weight="600" fill="${k.fg}">${lines.map((l, i) => `<tspan x="24" y="${232 + i * 21}">${esc(l)}</tspan>`).join("")}</text>
  <text x="24" y="${dateY}" font-family="${MONO}" font-size="11" fill="${k.faint}">${fmt(latest.date)}</text>`;
  return frame(360, H, k, inner, "", {
    title: "Live from letrelay.com",
    desc: `Last seen up ${today}. ${tools} tool pages, ${articles} articles. Latest article: ${latest.title}.`,
  });
}

writeFileSync(join(ROOT, "assets", "live.m.dark.svg"), stripM("dark"));
writeFileSync(join(ROOT, "assets", "live.m.light.svg"), stripM("light"));
writeFileSync(join(ROOT, "assets", "live.dark.svg"), strip("dark"));
writeFileSync(join(ROOT, "assets", "live.light.svg"), strip("light"));

// ---- README block ------------------------------------------------------------------------------------
const readmePath = join(ROOT, "README.md");
const readme = readFileSync(readmePath, "utf8");
const block = posts.map((p) => `- [${p.title.replace(/([\[\]])/g, "\\$1")}](${p.link}) <sub>${fmt(p.date)}</sub>`).join("\n");
const next = readme.replace(/<!--LATEST:START-->[\s\S]*?<!--LATEST:END-->/, `<!--LATEST:START-->\n${block}\n<!--LATEST:END-->`);
if (next === readme && !readme.includes("<!--LATEST:START-->")) throw new Error("README markers missing");
writeFileSync(readmePath, next);
console.log(`tools=${tools} articles=${articles} latest="${posts[0].title}" seen=${today}`);
