import { defineConfig } from "tsup";
import path from "node:path";
import { readdir, readFile, writeFile } from "node:fs/promises";

// Absolute path to the static motion stand-in. npm scripts run from the package
// root, so process.cwd() is the repo root here.
const motionStub = path.resolve("src/_motion/motionStub.tsx");

const shared = {
  format: ["esm"] as const,
  dts: true,
  treeshake: true,
  sourcemap: true,
  external: ["react", "react-dom", "react/jsx-runtime"],
};

// Every component uses hooks, context or portals, so the component entries are
// client modules. Without the directive, importing blackchalk into a React Server
// Component (the Next.js App Router default) throws at render.
//
// tsup's `banner` cannot carry it: the rollup tree-shaking pass strips module-level
// directives ("Module level directives cause errors when bundled"). So it is
// prepended after the build instead, and each source map is shifted down one line
// (a leading ";" in `mappings`) so stack traces still point at the right source.
const USE_CLIENT = '"use client";\n';
async function markClient(dir: string) {
  for (const name of await readdir(dir)) {
    if (!name.endsWith(".js")) continue;
    const file = path.join(dir, name);
    const code = await readFile(file, "utf8");
    if (code.startsWith(USE_CLIENT)) continue;
    await writeFile(file, USE_CLIENT + code);
    const map = JSON.parse(await readFile(`${file}.map`, "utf8"));
    map.mappings = ";" + map.mappings;
    await writeFile(`${file}.map`, JSON.stringify(map));
  }
}
const client = (dirs: string[]) => ({
  async onSuccess() {
    for (const dir of dirs) await markClient(dir);
  },
});

export default defineConfig([
  // Default `blackchalk` build — motion ON, unchanged. Cleans dist first.
  {
    ...shared,
    ...client(["dist", "dist/theme"]),
    entry: ["src/index.ts", "src/theme/index.ts"],
    clean: true,
    publicDir: "src/styles", // copies sketch.css / sketch.host.css / fonts.css → dist/
  },
  // `blackchalk/static` build — motion OFF. Aliases motion/react to the stub so the
  // framer-motion runtime is never bundled. Same source, same sketch look, no anim.
  // clean:false so it doesn't wipe the default build (this config runs second).
  {
    ...shared,
    ...client(["dist/static"]),
    entry: { index: "src/index.ts" },
    outDir: "dist/static",
    clean: false,
    // motion is a package dependency, so tsup would externalize `motion/react` and
    // esbuild would skip the alias. noExternal forces it through resolution, where the
    // alias redirects it to the (local, therefore bundled) stub — no framer-motion.
    noExternal: [/^motion(\/|$)/],
    esbuildOptions(options) {
      options.alias = { ...(options.alias ?? {}), "motion/react": motionStub };
    },
  },
  // `blackchalk/tokens` — tokens and theme maths only. No React, no banner, so it
  // stays importable from a Server Component or a build script.
  {
    ...shared,
    entry: { index: "src/tokens-entry.ts" },
    outDir: "dist/tokens",
    clean: false,
  },
]);
