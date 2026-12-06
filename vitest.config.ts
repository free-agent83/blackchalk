import path from "node:path";
import { defineConfig } from "vitest/config";

// Behaviour tests (keys, controlled and uncontrolled values, refs, form submission).
// jsdom has no layout, so drawn surfaces measure 0 and draw nothing: these tests cover
// behaviour; the look is covered by Storybook and the a11y/visual sweeps.
export default defineConfig({
  resolve: {
    // Tests check behaviour, not animation: the static stand-in mounts and unmounts at once, so
    // an overlay is gone the moment it closes instead of after its exit tween.
    alias: { "motion/react": path.resolve("src/_motion/motionStub.tsx") },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.tsx", "test/**/*.test.ts"],
    setupFiles: ["test/setup.ts"],
  },
});
