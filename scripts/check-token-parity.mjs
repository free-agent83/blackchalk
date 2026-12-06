#!/usr/bin/env node
/**
 * Token parity gate. The default colours are written in two places:
 * `src/styles/sketch.css` (the stylesheet every consumer loads) and
 * `src/theme/themes.ts` (the themes `SketchThemeProvider`, `applyTheme` and
 * `themeToCss` derive from). They must describe the same system, or a host that
 * switches from the stylesheet to the provider silently gets different colours.
 *
 * This derives every `--sketch-*` token from `defaultTheme` and `darkTheme` and
 * compares each against the matching block in sketch.css. Any difference fails,
 * naming the token and both values. Runs in `prepublishOnly`.
 */
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const bundled = await build({
  stdin: {
    contents: `export { deriveTokens } from "./src/theme/contract";
               export { defaultTheme, darkTheme } from "./src/theme/themes";`,
    resolveDir: ROOT,
    loader: "ts",
  },
  bundle: true,
  format: "esm",
  write: false,
  platform: "neutral",
});
const url = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString("base64")}`;
const { deriveTokens, defaultTheme, darkTheme } = await import(url);

const css = await readFile(join(ROOT, "src/styles/sketch.css"), "utf8");
const block = (selector) => {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`sketch.css has no "${selector} {" block`);
  const body = css.slice(start, css.indexOf("}", start));
  const out = {};
  for (const m of body.matchAll(/(--sketch-[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
};

// Tokens the stylesheet owns alone: the fonts (a host concern, deliberately absent
// from themes) and the spacing and type scales (not part of a colour theme).
const cssOnly = (name) => /^--sketch-font(-body)?$/.test(name) || /^--sketch-(space|text|control)-/.test(name);
const norm = (v) => v.replace(/\s+/g, "").toLowerCase();

const problems = [];
const compare = (label, theme, selector, base = {}) => {
  const derived = deriveTokens(theme);
  const declared = { ...base, ...block(selector) };
  for (const [name, value] of Object.entries(derived)) {
    if (!(name in declared)) problems.push(`${label}: ${name} is derived (${value}) but sketch.css ${selector} never sets it`);
    else if (norm(declared[name]) !== norm(value))
      problems.push(`${label}: ${name} is ${declared[name]} in sketch.css but ${value} from the theme`);
  }
  for (const name of Object.keys(block(selector))) {
    if (!cssOnly(name) && !(name in derived)) problems.push(`${label}: sketch.css ${selector} sets ${name}, which no theme derives`);
  }
};

const light = block(":root");
compare("light", defaultTheme, ":root");
// The dark block only overrides; anything it leaves out inherits from :root.
compare("dark", darkTheme, '[data-theme="dark"]', light);

if (problems.length) {
  console.error(`Token parity failed (${problems.length}). Fix whichever side is wrong:\n  ` + problems.join("\n  "));
  process.exit(1);
}
console.log("Token parity: sketch.css and the built-in themes agree.");
