import type { ReactNode } from "react";
import { colors } from "../tokens";

interface SketchFormFieldProps {
  label: string;
  error?: string;
  children: ReactNode;
}

export const SketchFormField = ({ label, error, children }: SketchFormFieldProps) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, fontFamily: "inherit" }}>
      <label
        style={{
          fontSize: "0.9rem",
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
            fontSize: "0.8rem",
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
