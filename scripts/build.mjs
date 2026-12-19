// Regenerates every static asset: `node scripts/build.mjs`
// (assets/live.*.svg is separate: scripts/live.mjs, run daily by the Action.)
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib.mjs";
import { hero } from "./hero.mjs";
import { stack, work, numbers, projects, button, BUTTONS } from "./panels.mjs";
import { heroM, stackM, numbersM, workM } from "./mobile.mjs";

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
  out(`projects.${theme}.svg`, projects(theme));
  out(`hero.m.${theme}.svg`, heroM(theme));
  out(`stack.m.${theme}.svg`, stackM(theme));
  out(`work.m.${theme}.svg`, workM(theme, { animated: true }));
  out(`work.m.still.${theme}.svg`, workM(theme, { animated: false }));
  out(`numbers.m.${theme}.svg`, numbersM(theme));
  out(`projects.m.${theme}.svg`, projects(theme, { mobile: true }));
  for (const b of BUTTONS) out(`btn-${b.id}.${theme}.svg`, button(theme, b));
}
