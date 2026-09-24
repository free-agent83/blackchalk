/**
 * Labelled wrapper pairing one input with an optional inline error message, stacked vertically.
 * Not for the label beside the control, use SketchFormRow; not for the whole form, use SketchForm.
 * `label` and `children` (the control) are required; `error`, when set, renders underlined below the control.
 */
import type { ReactNode } from "react";
import { colors, space, typography } from "../tokens";

interface SketchFormFieldProps {
  label: string;
  error?: string;
  children: ReactNode;
}

export const SketchFormField = ({ label, error, children }: SketchFormFieldProps) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: space[1], fontFamily: "inherit" }}>
      <label
        style={{
          fontSize: typography.size.md,
          fontWeight: 600,
          color: colors.fg,
          fontFamily: "inherit",
        }}
      >
        {label}
      </label>
      {children}
      {error && (
        <span
          style={{
            fontSize: typography.size.sm,
            fontWeight: 700,
            color: colors.fg,
            textDecoration: "underline",
            fontFamily: "inherit",
          }}
        >
          {error}
        </span>
      )}
    </div>
  );
};
