import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchEmptyState } from "./SketchEmptyState";
import { SketchButton } from "../primitives";
import { SketchToaster, toast } from "./SketchToast";

const meta: Meta<typeof SketchEmptyState> = {
  title: "Feedback/SketchEmptyState",
  component: SketchEmptyState,
};
export default meta;
type Story = StoryObj<typeof SketchEmptyState>;

export const Default: Story = {
  render: () => (
    <SketchEmptyState
      title="No sketches yet"
      description="Create your first sketch to start prototyping."
      action={<SketchButton onClick={() => toast("Sketch created")}>New sketch</SketchButton>}
    />
  ),
  decorators: [(Story) => (<><Story /><SketchToaster /></>)],
};

export const NoResults: Story = {
  render: () => (
    <SketchEmptyState icon="search" title="No results" description="Try a different search term." />
  ),
};
