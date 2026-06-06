import type { ReactNode } from "react";
import { SketchCard } from "../primitives";
import { colors } from "../tokens";

interface SketchIconRadioProps {
  icon: ReactNode;
  label: string;
  value: string;
  checked?: boolean;
  onChange?: (value: string) => void;
}

export const SketchIconRadio = ({ icon, label, value, checked, onChange }: SketchIconRadioProps) => {
  return (
    <SketchCard
      elevation={checked ? 2 : 1}
      fill={checked ? colors.light : undefined}
      className="sketch-interactive"
      style={{ cursor: "pointer", minWidth: 80 }}
      onClick={() => onChange?.(value)}
    >
      <div
        role="radio"
        aria-checked={checked}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          padding: "12px 16px",
          fontFamily: "inherit",
          fontSize: "0.85rem",
          color: checked ? colors.fg : colors.muted,
          fontWeight: checked ? 700 : 400,
          textAlign: "center",
        }}
      >
        <span style={{ display: "flex", fontSize: "1.4rem" }}>{icon}</span>
        <span>{label}</span>
      </div>
    </SketchCard>
  );
};

interface SketchIconRadioGroupOption {
  icon?: ReactNode;
  label: string;
  value: string;
}

interface SketchIconRadioGroupProps {
  name: string;
  options: SketchIconRadioGroupOption[];
  value: string;
  onChange: (value: string) => void;
  grid?: boolean;
}

export const SketchIconRadioGroup = ({ name, options, value, onChange, grid }: SketchIconRadioGroupProps) => {
  return (
    <div
      role="radiogroup"
      aria-label={name}
      style={{
        display: grid ? "grid" : "flex",
        gridTemplateColumns: grid ? "repeat(auto-fill, minmax(min(100%, 100px), 1fr))" : undefined,
        gap: 8,
        flexWrap: grid ? undefined : "wrap",
        fontFamily: "inherit",
      }}
    >
      {options.map((opt) => (
        <SketchIconRadio
          key={opt.value}
          icon={opt.icon ?? <span />}
          label={opt.label}
          value={opt.value}
          checked={value === opt.value}
          onChange={onChange}
        />
      ))}
    </div>
  );
};
