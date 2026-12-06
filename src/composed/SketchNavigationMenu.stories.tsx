import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  SketchNavigationMenu,
  SketchNavigationMenuList,
  SketchNavigationMenuItem,
  SketchNavigationMenuTrigger,
  SketchNavigationMenuContent,
  SketchNavigationMenuLink,
  type SketchNavigationMenuSize,
} from "./SketchNavigationMenu";
import { space } from "../tokens";

const meta: Meta<typeof SketchNavigationMenu> = {
  title: "Composed/SketchNavigationMenu",
  component: SketchNavigationMenu,
};
export default meta;
type Story = StoryObj<typeof SketchNavigationMenu>;

function Example({ defaultValue, size, label = "Main" }: { defaultValue?: string; size?: SketchNavigationMenuSize; label?: string }) {
  return (
    <SketchNavigationMenu aria-label={label} defaultValue={defaultValue} size={size}>
      <SketchNavigationMenuList>
        <SketchNavigationMenuItem value="product">
          <SketchNavigationMenuTrigger>Product</SketchNavigationMenuTrigger>
          <SketchNavigationMenuContent>
            <SketchNavigationMenuLink href="#boards" description="Plan on one wall">
              Boards
            </SketchNavigationMenuLink>
            <SketchNavigationMenuLink href="#notes" description="Write beside the work">
              Notes
            </SketchNavigationMenuLink>
          </SketchNavigationMenuContent>
        </SketchNavigationMenuItem>
        <SketchNavigationMenuItem value="help">
          <SketchNavigationMenuTrigger>Help</SketchNavigationMenuTrigger>
          <SketchNavigationMenuContent>
            <SketchNavigationMenuLink href="#guides">Guides</SketchNavigationMenuLink>
            <SketchNavigationMenuLink href="#contact">Contact</SketchNavigationMenuLink>
          </SketchNavigationMenuContent>
        </SketchNavigationMenuItem>
        <SketchNavigationMenuItem>
          <SketchNavigationMenuLink href="#pricing" active>
            Pricing
          </SketchNavigationMenuLink>
        </SketchNavigationMenuItem>
      </SketchNavigationMenuList>
    </SketchNavigationMenu>
  );
}

/** Closed, with the current page marked. */
export const Default: Story = {
  render: () => (
    <div style={{ padding: space[6] }}>
      <Example />
    </div>
  ),
};

/** The Product panel open. */
export const Open: Story = {
  render: () => (
    <div style={{ padding: space[6], minHeight: 300 }}>
      <Example defaultValue="product" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ padding: space[6], display: "flex", flexDirection: "column", gap: space[4] }}>
      <Example size="sm" label="Small" />
      <Example size="md" label="Medium" />
      <Example size="lg" label="Large" />
    </div>
  ),
};
