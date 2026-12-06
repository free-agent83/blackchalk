// Nothing in blackchalk is straight. A CSS background or border is a perfect rectangle, and
// it shows past a drawn outline as a hard edge. Fills come from the drawing
// (`drawnRect` / `fillUnder` in src/_rough/drawnSurface.ts, or a component's `fill` prop).
//
// This check fails on any component style that sets a background or a border. Stories,
// tests and the generated harnesses are exempt; the few allowed exceptions are listed below
// with the reason each one has no visible edge.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = join(import.meta.dirname, "..");
const src = join(root, "src");

const ALLOWED = {
  // A full-viewport scrim: its edges are the window's.
  "src/_behaviour/SketchDialogLayer.tsx": ["backgroundColor: colors.overlay"],
  // Fades at the ends of a scroll row: soft gradients, no edge.
  "src/composed/SketchScrollRow.tsx": ["linear-gradient"],
  // Pulls a caller's background out of the style so it is never applied.
  "src/primitives/SketchCard.tsx": ["_bgShorthand", "_bgColor"],
  // The token definitions themselves.
  "src/tokens.ts": ["var(--sketch-border)"],
};

// background / backgroundColor / border* set to a value, not cleared.
const RULE = /\b(background(?:Color|Image)?|border(?:Top|Right|Bottom|Left)?(?:Color|Width|Style)?):\s*([^,}\n]+)/g;
const CLEARED = /^\s*(["'`](none|transparent|0|inherit)["'`]|undefined|0|"none")\s*$/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "_sweep" || name === "_responsive") continue;
      walk(p, out);
    } else if (/\.tsx?$/.test(name) && !/\.(stories|test)\.tsx?$/.test(name) && !name.endsWith(".d.ts")) {
      out.push(p);
    }
  }
  return out;
}

const problems = [];
for (const file of walk(src)) {
  const rel = relative(root, file);
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, "");
    if (/^\s*(\*|\/\*)/.test(code)) return;
    for (const m of code.matchAll(RULE)) {
      const value = m[2].trim();
      if (CLEARED.test(value)) continue;
      // Type positions (`background?: string`) and rough.js options are not styles.
      if (/^(string|number|boolean|CSSProperties)/.test(value) || /\?\s*$/.test(m[1])) continue;
      if ((ALLOWED[rel] ?? []).some((ok) => code.includes(ok))) continue;
      problems.push(`${rel}:${i + 1}  ${m[0].trim()}`);
    }
  });
}

if (problems.length) {
  console.error("check:drawn — a CSS background or border draws a straight edge. Draw the fill instead");
  console.error("(drawnRect / fillUnder in src/_rough/drawnSurface.ts, or the component's `fill` prop):\n");
  for (const p of problems) console.error("  " + p);
  process.exit(1);
}
console.log("check:drawn — no CSS backgrounds or borders in components.");
