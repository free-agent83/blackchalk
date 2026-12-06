import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  SketchAlertDialog,
  SketchAlertDialogTrigger,
  SketchAlertDialogContent,
  SketchAlertDialogTitle,
  SketchAlertDialogDescription,
  SketchAlertDialogFooter,
  SketchAlertDialogCancel,
  SketchAlertDialogAction,
} from "./SketchAlertDialog";
import { SketchButton } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchAlertDialog> = {
  title: "Composed/SketchAlertDialog",
  component: SketchAlertDialog,
};
export default meta;
type Story = StoryObj<typeof SketchAlertDialog>;

function Example({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <div style={{ padding: space[6], minHeight: 360 }}>
      <SketchAlertDialog defaultOpen={defaultOpen}>
        <SketchAlertDialogTrigger>
          <SketchButton>Delete project</SketchButton>
        </SketchAlertDialogTrigger>
        <SketchAlertDialogContent>
          <SketchAlertDialogTitle>Delete this project?</SketchAlertDialogTitle>
          <SketchAlertDialogDescription>Its pages go with it. This can't be undone.</SketchAlertDialogDescription>
          <SketchAlertDialogFooter>
            <SketchAlertDialogCancel>Cancel</SketchAlertDialogCancel>
            <SketchAlertDialogAction>Delete</SketchAlertDialogAction>
          </SketchAlertDialogFooter>
        </SketchAlertDialogContent>
      </SketchAlertDialog>
    </div>
  );
}

/** Closed: the button opens it, and focus lands on Cancel. */
export const Default: Story = { render: () => <Example /> };

/** Open: title, description and the two answers. A click on the backdrop does nothing. */
export const Open: Story = { render: () => <Example defaultOpen /> };
