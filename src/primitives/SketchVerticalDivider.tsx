import { useRef, useEffect } from "react";

interface SketchVerticalDividerProps {
  style?: React.CSSProperties;
}

export const SketchVerticalDivider = ({ style }: SketchVerticalDividerProps) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const inject = () => {
      if (el.shadowRoot) {
        if (el.shadowRoot.querySelector("style[data-sketch-cleanup]")) return;
        const s = document.createElement("style");
        s.setAttribute("data-sketch-cleanup", "");
        s.textContent = [
          ":host { background: transparent !important; background-color: transparent !important; }",
          ":host > * { background: transparent !important; background-color: transparent !important; }",
          "svg { background: transparent !important; }",
          "path, line { stroke: var(--sketch-border) !important; }",
        ].join(" ");
        el.shadowRoot.appendChild(s);
      } else {
        setTimeout(inject, 50);
      }
    };
    inject();
  }, []);

  return (
    <div
      style={{
        alignSelf: "stretch",
        flexShrink: 0,
        width: 8,
        margin: "0 0.25rem",
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: "200%",
          transform: "translate(-50%, -50%) rotate(90deg)",
          transformOrigin: "center",
        }}
      >
        <wired-divider ref={ref} />
      </div>
    </div>
  );
};
