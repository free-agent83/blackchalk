import { defineConfig } from "vitest/config";

// Behaviour tests (keys, controlled and uncontrolled values, refs, form submission).
// jsdom has no layout, so drawn surfaces measure 0 and draw nothing: these tests cover
// behaviour; the look is covered by Storybook and the a11y/visual sweeps.
export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.tsx", "test/**/*.test.ts"],
    setupFiles: ["test/setup.ts"],
  },
});
