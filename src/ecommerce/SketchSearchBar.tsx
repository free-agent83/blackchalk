import { SketchSearchInput } from "../primitives";

interface SketchSearchBarProps {
  value?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
}

export const SketchSearchBar = ({
  value,
  placeholder = "Search...",
  onChange,
}: SketchSearchBarProps) => {
  return (
    <div style={{ fontFamily: "inherit", width: "100%", minWidth: 0, overflow: "hidden" }}>
      <SketchSearchInput
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        style={{ width: "100%", display: "block" }}
      />
    </div>
  );
};
