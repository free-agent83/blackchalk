/**
 * A "Sort by:" label paired with a SketchSelect dropdown, for reordering a product listing.
 * Not for the generic dropdown, use SketchSelect directly instead.
 * `options` is required; `selected` and `onChange` control the underlying SketchSelect.
 */
import { useId } from "react";
import { SketchSelect } from "../primitives";
import { colors, space, typography } from "../tokens";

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
  const labelId = `sketch-sort-label-${useId().replace(/:/g, "")}`;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: space[2],
        fontFamily: "inherit",
      }}
    >
      <span id={labelId} style={{ fontSize: typography.size.md, color: colors.muted, whiteSpace: "nowrap" }}>
        Sort by:
      </span>
      <SketchSelect options={options} selected={selected} onChange={onChange} aria-labelledby={labelId} />
    </div>
  );
};
