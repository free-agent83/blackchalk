import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchForm } from "./SketchForm";
import { SketchFormField } from "./SketchFormField";
import { SketchInput, SketchButton } from "../primitives";
import { SketchToaster, toast } from "../feedback";

const meta: Meta<typeof SketchForm> = {
  title: "Composed/SketchForm",
  component: SketchForm,
};
export default meta;

type Story = StoryObj<typeof SketchForm>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <SketchToaster />
      <SketchForm onSubmit={(e) => { e.preventDefault(); toast("Saved"); }}>
        <SketchFormField label="Name">
          <SketchInput placeholder="Ada Lovelace" />
        </SketchFormField>
        <SketchFormField label="Email">
          <SketchInput placeholder="ada@example.com" />
        </SketchFormField>
        <SketchButton variant="primary" type="submit">
          Save
        </SketchButton>
      </SketchForm>
    </div>
  ),
};
