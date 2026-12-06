/**
 * Panels the user can make wider or taller by dragging the drawn handle between them: a list beside
 * its detail, an editor above its output. Built from parts, with a handle between each two panels:
 *
 *   <SketchResizable onLayoutChange={save} style={{ height: 320 }}>
 *     <SketchResizablePanel defaultSize={30} minSize={20}>…</SketchResizablePanel>
 *     <SketchResizableHandle aria-label="Resize list" />
 *     <SketchResizablePanel>…</SketchResizablePanel>
 *   </SketchResizable>
 *
 * `orientation="horizontal"` (default) sets panels side by side, "vertical" stacks them (give the
 * group a height). Sizes are percentages of the group. `onLayoutChange(sizes)` reports every
 * change; pass `sizes` to control the layout, otherwise panels start from `defaultSize`.
 * The handle is a focusable separator: arrows move it by `keyboardStep`, Home and End take the
 * panel before it to its smallest and largest. Moving a handle changes only the two panels beside
 * it. Panels clip what does not fit; put a SketchScrollArea inside one that should scroll.
 * Not for a fixed two-column page (SketchSplitLayout) or a collapsing app sidebar (SketchAppShell).
 */
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, roughness, strokes } from "../tokens";
import { defaultLayout, handleRange, resizeAt, type PanelLimits } from "./_resizableLayout";

export type SketchResizableOrientation = "horizontal" | "vertical";

interface Panel extends PanelLimits {
  id: string;
  node: HTMLElement;
}

interface ResizableContextValue {
  orientation: SketchResizableOrientation;
  panels: Panel[];
  /** One per panel, in page order. */
  sizes: number[];
  register: (panel: Panel) => () => void;
  resize: (index: number, size: number) => void;
}

const ResizableContext = createContext<ResizableContextValue | null>(null);

function useResizable(part: string) {
  const context = useContext(ResizableContext);
  if (!context) throw new Error(`blackchalk: ${part} must be inside a SketchResizable`);
  return context;
}

const follows = (a: Node, b: Node) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

export interface SketchResizableProps extends ComponentPropsWithoutRef<"div"> {
  /** "horizontal" (default): side by side. "vertical": stacked. */
  orientation?: SketchResizableOrientation;
  /** Controlled layout: one percentage per panel, in order, totalling 100. */
  sizes?: number[];
  /** Called with the whole layout each time the user moves a handle. */
  onLayoutChange?: (sizes: number[]) => void;
}

/* @__PURE__ */
export const SketchResizable = forwardRef<HTMLDivElement, SketchResizableProps>(function SketchResizable(
  { orientation = "horizontal", sizes: sizesProp, onLayoutChange, style, children, ...rest },
  ref,
) {
  const [panels, setPanels] = useState<Panel[]>([]);
  const register = useCallback((panel: Panel) => {
    setPanels((list) => [...list, panel].sort((a, b) => (follows(a.node, b.node) ? -1 : 1)));
    return () => setPanels((list) => list.filter((p) => p.id !== panel.id));
  }, []);

  // The user's own layout belongs to one set of panels; a different set starts from its defaults.
  const key = panels.map((p) => p.id).join(" ");
  const [own, setOwn] = useState<{ key: string; sizes: number[] } | null>(null);
  const controlled = sizesProp?.length === panels.length ? sizesProp : undefined;
  const current = controlled ?? (own?.key === key ? own.sizes : defaultLayout(panels));

  const resize = (index: number, size: number) => {
    const next = resizeAt(current, panels, index, size);
    if (next[index] === current[index]) return;
    if (!controlled) setOwn({ key, sizes: next });
    onLayoutChange?.(next);
  };

  return (
    <ResizableContext.Provider value={{ orientation, panels, sizes: current, register, resize }}>
      <div
        {...rest}
        ref={ref}
        data-orientation={orientation}
        style={{
          display: "flex",
          flexDirection: orientation === "horizontal" ? "row" : "column",
          width: "100%",
          height: "100%",
          ...style,
        }}
      >
        {children}
      </div>
    </ResizableContext.Provider>
  );
});

export interface SketchResizablePanelProps extends ComponentPropsWithoutRef<"div"> {
  /** Starting size, percent of the group. Panels without one share what is left. */
  defaultSize?: number;
  /** Smallest size, percent. Default 10. */
  minSize?: number;
  /** Largest size, percent. Default 100. */
  maxSize?: number;
}

/* @__PURE__ */
export const SketchResizablePanel = forwardRef<HTMLDivElement, SketchResizablePanelProps>(function SketchResizablePanel(
  { defaultSize, minSize = 10, maxSize = 100, id: idProp, style, ...rest },
  ref,
) {
  const { register, panels, sizes } = useResizable("SketchResizablePanel");
  const ownId = useId();
  const id = idProp ?? ownId;
  const nodeRef = useRef<HTMLDivElement>(null);
  const setRef = useMemo(() => mergeRefs(nodeRef, ref), [ref]);

  useLayoutEffect(
    () => register({ id, node: nodeRef.current!, defaultSize, minSize, maxSize }),
    [register, id, defaultSize, minSize, maxSize],
  );

  const index = panels.findIndex((p) => p.id === id);
  // Before the group has counted its panels (and on the server) the default size stands in.
  const size = sizes[index] ?? defaultSize;

  return (
    <div
      {...rest}
      id={id}
      ref={setRef}
      data-size={size}
      style={{ flex: `${size ?? 50} 1 0px`, minWidth: 0, minHeight: 0, overflow: "hidden", ...style }}
    />
  );
});

export interface SketchResizableHandleProps extends ComponentPropsWithoutRef<"div"> {
  /** The handle stays drawn but cannot be moved or focused. */
  disabled?: boolean;
  /** Percent moved per arrow key press. Default 5. */
  keyboardStep?: number;
}

/* @__PURE__ */
export const SketchResizableHandle = forwardRef<HTMLDivElement, SketchResizableHandleProps>(
  function SketchResizableHandle(
    {
      disabled,
      keyboardStep = 5,
      "aria-label": ariaLabel,
      "aria-labelledby": labelledby,
      style,
      onKeyDown,
      onFocus,
      onBlur,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      ...rest
    },
    ref,
  ) {
    const { orientation, panels, sizes, resize } = useResizable("SketchResizableHandle");
    const horizontal = orientation === "horizontal";
    const [node, setNode] = useState<HTMLDivElement | null>(null);
    const drag = useRef<{ from: number; size: number; perPixel: number } | null>(null);
    const [dragging, setDragging] = useState(false);
    const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

    // The panel before this handle: it is the one the separator's value describes.
    const index = node ? panels.filter((p) => follows(p.node, node)).length - 1 : -1;
    const ready = index >= 0 && index < panels.length - 1;
    const range = ready ? handleRange(sizes, panels, index) : { min: 0, max: 100 };
    const now = ready ? sizes[index] : 50;
    // In right-to-left text the first panel sits on the right, so sideways movement flips.
    const sign = () => (horizontal && node && getComputedStyle(node).direction === "rtl" ? -1 : 1);

    const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
      (rc, { w, h }) => {
        const ink = disabled ? colors.muted : colors.fg;
        const line = { roughness: roughness.line, stroke: ink, strokeWidth: strokes.interactive };
        // The grip: a clear paper-coloured tab on the line with three short ridges across it, so
        // it reads as something to take hold of. A disabled handle keeps its grip in muted ink.
        const [gw, gh] = horizontal ? [16, 44] : [44, 16];
        const gx = (w - gw) / 2;
        const gy = (h - gh) / 2;
        const ridge = { roughness: roughness.fine, stroke: ink, strokeWidth: strokes.surface };
        const ridges = [-1, 0, 1].map((k) =>
          horizontal
            ? rc.line(gx + 4, gy + gh / 2 + k * 8, gx + gw - 4, gy + gh / 2 + k * 8, ridge)
            : rc.line(gx + gw / 2 + k * 8, gy + 4, gx + gw / 2 + k * 8, gy + gh - 4, ridge),
        );
        return [
          horizontal ? rc.line(w / 2, 2, w / 2, h - 2, line) : rc.line(2, h / 2, w - 2, h / 2, line),
          rc.rectangle(gx, gy, gw, gh, { ...line, roughness: roughness.fine, fill: colors.bg, fillStyle: "solid" }),
          ...ridges,
        ];
      },
      [horizontal, disabled],
    );
    const setRef = useMemo(() => mergeRefs(setNode, boxRef, ref), [boxRef, ref]);

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || disabled || !ready) return;
      revealFocus();
      let to: number;
      if (e.key === (horizontal ? "ArrowRight" : "ArrowDown")) to = now + keyboardStep * sign();
      else if (e.key === (horizontal ? "ArrowLeft" : "ArrowUp")) to = now - keyboardStep * sign();
      else if (e.key === "Home") to = range.min;
      else if (e.key === "End") to = range.max;
      else return;
      e.preventDefault();
      resize(index, to);
    };

    const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(e);
      if (e.defaultPrevented || disabled || !ready || e.button !== 0) return;
      e.preventDefault(); // no text selection while dragging
      focusBind.onPointerDown();
      e.currentTarget.focus();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      // 100% is the room the panels share, which is the group less its handles.
      const room = panels.reduce((sum, p) => {
        const r = p.node.getBoundingClientRect();
        return sum + (horizontal ? r.width : r.height);
      }, 0);
      if (!room) return;
      drag.current = { from: horizontal ? e.clientX : e.clientY, size: now, perPixel: (100 / room) * sign() };
      setDragging(true);
    };

    const endDrag = () => {
      drag.current = null;
      setDragging(false);
    };

    return (
      <div
        {...rest}
        ref={setRef}
        role="separator"
        // A line between side-by-side panels stands upright.
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-label={labelledby ? ariaLabel : (ariaLabel ?? "Resize panels")}
        aria-labelledby={labelledby}
        aria-controls={ready ? panels[index].id : undefined}
        aria-valuenow={Math.round(now)}
        aria-valuemin={Math.round(range.min)}
        aria-valuemax={Math.round(range.max)}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        data-orientation={orientation}
        data-state={dragging ? "dragging" : "idle"}
        data-disabled={disabled ? "" : undefined}
        onKeyDown={handleKeyDown}
        onFocus={(e) => {
          focusBind.onFocus();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          focusBind.onBlur();
          onBlur?.(e);
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={(e) => {
          onPointerMove?.(e);
          const d = drag.current;
          if (d) resize(index, d.size + ((horizontal ? e.clientX : e.clientY) - d.from) * d.perPixel);
        }}
        onPointerUp={(e) => {
          endDrag();
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          endDrag();
          onPointerCancel?.(e);
        }}
        onLostPointerCapture={(e) => {
          endDrag();
          onLostPointerCapture?.(e);
        }}
        style={{
          position: "relative",
          flex: "0 0 20px",
          alignSelf: "stretch",
          outline: "none",
          touchAction: "none",
          userSelect: "none",
          cursor: disabled ? "default" : horizontal ? "col-resize" : "row-resize",
          ...style,
        }}
      >
        <svg {...svgProps} />
        {!disabled && <SketchFocusHalo overhang={0} visible={keyboardFocus} />}
      </div>
    );
  },
);
