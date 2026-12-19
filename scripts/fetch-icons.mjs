// One-off: pulls the official logo paths from the simple-icons package (CC0) into scripts/icons.json
// so the SVG build is reproducible and offline. Run: node scripts/fetch-icons.mjs
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SLUGS = [
  "typescript", "javascript", "python", "postgresql", "react", "nextdotjs", "tailwindcss", "nodedotjs",
  "supabase", "vercel", "cloudflare", "githubactions", "playwright", "vitest", "git", "github", "html5",
  "css3", "framer", "zod", "googlegemini", "resend", "leaflet",
];

const out = {};
for (const slug of SLUGS) {
  const res = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`);
  if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`);
  const svg = await res.text();
  const title = /<title>([^<]+)<\/title>/.exec(svg)?.[1] ?? slug;
  const d = [...svg.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1]).join(" ");
  if (!d) throw new Error(`${slug}: no path`);
  out[slug] = { title, d };
}
const file = join(dirname(fileURLToPath(import.meta.url)), "icons.json");
writeFileSync(file, JSON.stringify(out));
console.log(Object.keys(out).length, "icons ->", file);
