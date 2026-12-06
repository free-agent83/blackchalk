#!/usr/bin/env node
/**
 * Agent-docs gate. AGENTS.md, the packaged skill and the README ship to every consumer's agent,
 * so they must not drift from the code:
 *  1. Every `Sketch*` name they mention is a real export (components, parts and types alike).
 *  2. Every `npm run <script>` / `npm test` in AGENTS.md exists in package.json.
 *  3. Every check CI runs (typecheck, test, check:*, build, a11y) is listed in AGENTS.md.
 * Fails naming each problem. Runs in CI and `prepublishOnly`.
 */
import ts from "typescript";
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = ["AGENTS.md", "skills/blackchalk/SKILL.md", "README.md"];

const program = ts.createProgram([join(ROOT, "src/index.ts")], {
  jsx: ts.JsxEmit.ReactJSX,
  module: ts.ModuleKind.ESNext,
  target: ts.ScriptTarget.ES2020,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();
const entry = checker.getSymbolAtLocation(program.getSourceFile(join(ROOT, "src/index.ts")));
const exported = new Set(checker.getExportsOfModule(entry).map((s) => s.getName()));

const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
const scripts = new Set(Object.keys(pkg.scripts ?? {}));
const problems = [];

for (const doc of DOCS) {
  const text = await readFile(join(ROOT, doc), "utf8");
  // `SketchDropdownMenu…` style ellipses name a family, not an export.
  for (const m of text.matchAll(/\bSketch[A-Z]\w*/g)) {
    const name = m[0];
    if (text[m.index + name.length] === "…") continue;
    if (!exported.has(name)) problems.push(`${doc}: names ${name}, which blackchalk does not export`);
  }
}

const agents = await readFile(join(ROOT, "AGENTS.md"), "utf8");
const listed = new Set();
for (const m of agents.matchAll(/npm (?:run ([\w:-]+)|(test)\b)/g)) {
  const name = m[1] ?? m[2];
  listed.add(name);
  if (!scripts.has(name)) problems.push(`AGENTS.md: lists \`npm ${m[1] ? "run " : ""}${name}\`, which package.json does not define`);
}

const ci = await readFile(join(ROOT, ".github/workflows/ci.yml"), "utf8");
for (const m of ci.matchAll(/npm (?:run ([\w:-]+)|(test)\b)/g)) {
  const name = (m[1] ?? m[2]).replace(/:gate$/, "");
  if (!listed.has(name)) problems.push(`AGENTS.md: CI runs \`${name}\` but the commands list does not mention it`);
}

const unique = [...new Set(problems)];
if (unique.length) {
  console.error(`Agent docs check failed (${unique.length}):\n  ` + unique.join("\n  "));
  process.exit(1);
}
console.log("Agent docs: every component and command they name is real, and CI's checks are listed.");
