import { defineConfig } from "tsup";
import path from "node:path";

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

export default defineConfig([
  // Default `blackchalk` build — motion ON, unchanged. Cleans dist first.
  {
    ...shared,
    entry: ["src/index.ts", "src/theme/index.ts"],
    clean: true,
    publicDir: "src/styles", // copies sketch.css / sketch.host.css / fonts.css → dist/
  },
  // `blackchalk/static` build — motion OFF. Aliases motion/react to the stub so the
  // framer-motion runtime is never bundled. Same source, same sketch look, no anim.
  // clean:false so it doesn't wipe the default build (this config runs second).
  {
    ...shared,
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
]);
