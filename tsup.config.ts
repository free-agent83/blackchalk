import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/theme/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  treeshake: true,
  sourcemap: true,
  external: ["react", "react-dom", "react/jsx-runtime"],
  publicDir: "src/styles", // copies sketch.css -> dist/sketch.css (the ./styles.css export)
});
