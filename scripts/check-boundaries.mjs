// The agnostic core (docs/contract.md, section 6; docs/maturity/PLAN.md, "Staying agnostic"):
//  1. Adapters (src/adapters/<name>/) hold no drawing and no behaviour: they import only the
//     core barrel ("../../index" or "blackchalk"), React, and their own files.
//  2. The core never imports an adapter, and never imports Radix outside src/_behaviour/,
//     so the behaviour layer stays swappable.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("src");
const problems = [];

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (/\.(tsx?|mjs)$/.test(e.name) && !/\.(stories|test)\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
}

const importsOf = (code) => [...code.matchAll(/(?:import|export)[^"']*?from\s*["']([^"']+)["']/g)].map((m) => m[1]);

for (const file of await walk(root)) {
  const rel = path.relative(root, file);
  const code = await readFile(file, "utf8");
  const inAdapter = rel.startsWith("adapters" + path.sep);
  for (const spec of importsOf(code)) {
    if (inAdapter) {
      const own = rel.split(path.sep).slice(0, 2).join(path.sep);
      const target = spec.startsWith(".") ? path.relative(root, path.resolve(path.dirname(file), spec)) : null;
      const ok =
        spec === "react" ||
        spec === "react/jsx-runtime" ||
        spec === "blackchalk" ||
        (target !== null && (target === "index" || target.startsWith(own)));
      if (!ok) problems.push(`${rel}: adapter imports "${spec}"; adapters may import only the core barrel, React and their own files`);
    } else {
      if (spec.includes("adapters/")) problems.push(`${rel}: the core imports an adapter ("${spec}")`);
      if (spec.startsWith("@radix-ui/") && !rel.startsWith("_behaviour" + path.sep))
        problems.push(`${rel}: imports Radix ("${spec}") outside src/_behaviour/`);
    }
  }
}

if (problems.length) {
  console.error("Boundary check failed:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log("Boundaries: adapters use only the core; Radix stays inside src/_behaviour/.");
