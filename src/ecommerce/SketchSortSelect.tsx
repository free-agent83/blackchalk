import { SketchSelect } from "../primitives";
import { colors } from "../tokens";

interface SortOption {
  value: string;
  label: string;
}

interface SketchSortSelectProps {
  options: SortOption[];
  selected?: string;
  onChange?: (value: string) => void;
}

export const SketchSortSelect = ({
  options,
  selected,
  onChange,
}: SketchSortSelectProps) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        fontFamily: "inherit",
      }}
    >
      <span style={{ fontSize: "0.9rem", color: colors.muted, whiteSpace: "nowrap" }}>
        Sort by:
      </span>
      <SketchSelect options={options} selected={selected} onChange={onChange} />
    </div>
  );
};
