import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs"],
  framework: { name: "@storybook/react-vite", options: {} },
  // Radix ships its modules with a "use client" directive, which Rollup warns about once per
  // module when bundling. It is meaningless in a Storybook bundle, so drop just that warning.
  async viteFinal(config) {
    config.build ??= {};
    config.build.rollupOptions ??= {};
    const previous = config.build.rollupOptions.onwarn;
    config.build.rollupOptions.onwarn = (warning, warn) => {
      if (warning.code === "MODULE_LEVEL_DIRECTIVE") return;
      if (previous) previous(warning, warn);
      else warn(warning);
    };
    return config;
  },
};

export default config;
