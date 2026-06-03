import { useRef, useEffect } from "react";

interface SketchDividerProps {
  elevation?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const SketchDivider = ({ elevation, className, style }: SketchDividerProps) => {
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

  return <wired-divider ref={ref} elevation={elevation} className={className} style={style} />;
};
