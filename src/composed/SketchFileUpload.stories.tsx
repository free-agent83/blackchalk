import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchFileUpload } from "./SketchFileUpload";
import { SketchFormField } from "./SketchFormField";
import { space } from "../tokens";

const meta: Meta<typeof SketchFileUpload> = {
  title: "Composed/SketchFileUpload",
  component: SketchFileUpload,
};
export default meta;

type Story = StoryObj<typeof SketchFileUpload>;

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 360 } as const;

const sample = (name: string, bytes: number) => new File([new Uint8Array(bytes)], name, { lastModified: 0 });

export const Default: Story = {
  render: () => (
    <div style={col}>
      <SketchFileUpload aria-label="Choose a file" />
    </div>
  ),
};

export const WithFiles: Story = {
  render: () => (
    <div style={col}>
      <SketchFormField label="Attachments">
        <SketchFileUpload
          multiple
          accept=".pdf,.csv,image/*"
          maxSize={5 * 1024 * 1024}
          hint="PDF, CSV or images, up to 5 MB each"
          defaultFiles={[sample("invoice-march.pdf", 183500), sample("customer-usage-export-2026-11-30-all-workspaces.csv", 48_912)]}
        />
      </SketchFormField>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchFileUpload size="sm" buttonLabel="Small" />
      <SketchFileUpload size="md" buttonLabel="Medium" />
      <SketchFileUpload size="lg" buttonLabel="Large" />
    </div>
  ),
};

export const InvalidAndDisabled: Story = {
  render: () => (
    <div style={col}>
      <SketchFormField label="Receipt" error="Add a receipt to continue">
        <SketchFileUpload />
      </SketchFormField>
      <SketchFormField label="Signed agreement" description="Locked once the agreement is approved.">
        <SketchFileUpload disabled defaultFiles={[sample("agreement-signed.pdf", 184_320)]} />
      </SketchFormField>
    </div>
  ),
};
