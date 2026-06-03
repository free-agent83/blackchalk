import { useRef, useEffect } from "react";

interface FilterChip {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

interface SketchFilterBarProps {
  filters: FilterChip[];
}

/** A wired-button chip — active state gets thicker stroke + bold */
function ChipButton({ label, active, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add("sketch-interactive");
    const inject = () => {
      if (el.shadowRoot) {
        const existing = el.shadowRoot.querySelector("style[data-chip]");
        if (!existing) {
          const s = document.createElement("style");
          s.setAttribute("data-chip", "");
          s.textContent = [
            `:host { display: flex !important; width: auto !important; }`,
            `button { display: flex !important; align-items: center !important; justify-content: center !important; white-space: nowrap !important; font-weight: ${active ? "700" : "400"} !important; }`,
            active ? `path { stroke-width: 2 !important; }` : "",
          ].join(" ");
          el.shadowRoot.appendChild(s);
        }
      } else {
        setTimeout(inject, 50);
      }
    };
    inject();
  }, [active]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !onClick) return;
    const handler = (e: Event) => onClick();
    el.addEventListener("click", handler);
    return () => el.removeEventListener("click", handler);
  }, [onClick]);

  return (
    <wired-button ref={ref} style={{ fontSize: "0.85rem" }}>
      {label}
    </wired-button>
  );
}

export const SketchFilterBar = ({ filters }: SketchFilterBarProps) => {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 8,
        alignItems: "center",
        fontFamily: "inherit",
      }}
    >
      {filters.map((filter) => (
        <div key={filter.label} style={{ display: "inline-flex" }}>
          <ChipButton label={filter.label} active={filter.active} onClick={filter.onClick} />
        </div>
      ))}
    </div>
  );
};
