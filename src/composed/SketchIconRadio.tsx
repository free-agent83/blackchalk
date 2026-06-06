import { useState, useEffect, type ReactNode } from "react";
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
  value?: string;
  onChange?: (value: string) => void;
  grid?: boolean;
}

export const SketchIconRadioGroup = ({ name, options, value, onChange, grid }: SketchIconRadioGroupProps) => {
  // Controlled only when both value and onChange are supplied; otherwise the
  // group tracks its own selection so it responds in a static sketch.
  const isControlled = value !== undefined && onChange !== undefined;
  const [internal, setInternal] = useState(value);
  const current = isControlled ? value : internal;
  useEffect(() => {
    if (isControlled) setInternal(value);
  }, [value, isControlled]);
  const select = (v: string) => {
    if (!isControlled) setInternal(v);
    onChange?.(v);
  };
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
          checked={current === opt.value}
          onChange={select}
        />
      ))}
    </div>
  );
};
