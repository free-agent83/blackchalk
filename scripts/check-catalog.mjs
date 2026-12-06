#!/usr/bin/env node
/**
 * Catalogue gate. CATALOG.md is the first file an agent reads to choose a
 * component, so it must name exactly what the package exports: a component
 * missing from it is invisible to an agent, and a row for a component that no
 * longer exists sends an agent to an import that fails.
 *
 * Reads the real export list of src/index.ts through the TypeScript compiler
 * (every value export named `Sketch*`, so types are ignored) and compares it with
 * the component names in the first column of CATALOG.md's tables (plus a compound
 * component's parts, named in backticks in its own row). Fails, naming
 * each name on the wrong side. Runs in `prepublishOnly`.
 */
import ts from "typescript";
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const program = ts.createProgram([join(ROOT, "src/index.ts")], {
  jsx: ts.JsxEmit.ReactJSX,
  module: ts.ModuleKind.ESNext,
  target: ts.ScriptTarget.ES2020,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();
const entry = checker.getSymbolAtLocation(program.getSourceFile(join(ROOT, "src/index.ts")));
const exported = new Set(
  checker
    .getExportsOfModule(entry)
    .filter((s) => {
      const target = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s;
      return target.flags & ts.SymbolFlags.Value;
    })
    .map((s) => s.getName())
    .filter((name) => name.startsWith("Sketch")),
);

const catalog = await readFile(join(ROOT, "CATALOG.md"), "utf8");
const listed = new Set();
for (const line of catalog.split("\n")) {
  const m = line.match(/^\|\s*`?(Sketch\w+)`?\s*\|/);
  if (!m) continue;
  listed.add(m[1]);
  // A component built from parts lists them in its own row, in backticks:
  // `SketchPopoverTrigger` in SketchPopover's row covers that part.
  for (const p of line.matchAll(/`(Sketch\w+)`/g)) if (p[1].startsWith(m[1])) listed.add(p[1]);
}

const missing = [...exported].filter((n) => !listed.has(n)).sort();
const stale = [...listed].filter((n) => !exported.has(n)).sort();

if (missing.length || stale.length) {
  if (missing.length) console.error(`Exported but not in CATALOG.md (${missing.length}): ${missing.join(", ")}`);
  if (stale.length) console.error(`In CATALOG.md but not exported (${stale.length}): ${stale.join(", ")}`);
  process.exit(1);
}
console.log(`Catalogue: all ${exported.size} exported components are listed, and nothing else is.`);
