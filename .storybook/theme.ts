import { create } from "@storybook/theming";
import pkg from "../package.json";

// Brands the manager sidebar with the library name + current version, so the
// running version is always visible in Storybook. Version tracks package.json.
export default create({
  base: "light",
  brandTitle: `blackchalk · v${pkg.version}`,
  brandUrl: "https://blackchalk.design",
  brandTarget: "_blank",
});
