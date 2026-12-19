// Regenerates every static asset: `node scripts/build.mjs`
// (assets/live.*.svg is separate: scripts/live.mjs, run daily by the Action.)
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib.mjs";
import { hero } from "./hero.mjs";
import { stack, work, numbers, card, CARDS, button, BUTTONS } from "./panels.mjs";

const out = (name, svg) => {
  mkdirSync(join(ROOT, "assets"), { recursive: true });
  writeFileSync(join(ROOT, "assets", name), svg);
  console.log(name.padEnd(30), (svg.length / 1024).toFixed(1) + " KB");
};

for (const theme of ["dark", "light"]) {
  out(`hero.${theme}.svg`, hero({ theme, animated: true }));
  out(`hero.still.${theme}.svg`, hero({ theme, animated: false }));
  out(`stack.${theme}.svg`, stack(theme));
  out(`work.${theme}.svg`, work(theme, { animated: true }));
  out(`work.still.${theme}.svg`, work(theme, { animated: false }));
  out(`numbers.${theme}.svg`, numbers(theme));
  for (const c of CARDS) out(`card-${c.id}.${theme}.svg`, card(theme, c));
  for (const b of BUTTONS) out(`btn-${b.id}.${theme}.svg`, button(theme, b));
}
