/**
 * A segmented control: a few choices side by side in one drawn box, the chosen ones inked in.
 * `type="single"` picks one (a `role="radiogroup"`; `value` is a string) and `type="multiple"`
 * any number (a `role="toolbar"` of pressed buttons; `value` is a string[]). Built from parts:
 *
 *   <SketchToggleGroup type="single" defaultValue="list" aria-label="View">
 *     <SketchToggleGroupItem value="list">List</SketchToggleGroupItem>
 *     <SketchToggleGroupItem value="board">Board</SketchToggleGroupItem>
 *   </SketchToggleGroup>
 *
 * One tab stop; arrows, Home and End move between segments, Space or Enter presses one. Name the
 * group with `aria-label`, and name an icon-only item too.
 * Not for switching panels of content (SketchTabs), a form choice that needs to be submitted
 * (SketchRadioGroup or SketchIconRadioGroup) or a single on/off setting (SketchToggle).
 */
import { createContext, forwardRef, useContext, useMemo, useRef, type ComponentPropsWithoutRef } from "react";
import { ToggleGroup } from "../_behaviour";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { useControllable } from "../_util/useControllable";
import { colors, control, fills, roughness, space, strokes, type SketchControlSize } from "../tokens";

export type SketchToggleGroupSize = SketchControlSize;

const SizeContext = createContext<SketchToggleGroupSize>("md");

interface ToggleGroupBase extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange" | "dir"> {
  /** Default "md". Compact density steps every size down. */
  size?: SketchToggleGroupSize;
  disabled?: boolean;
}

export interface SketchToggleGroupSingleProps extends ToggleGroupBase {
  type: "single";
  /** The chosen item's value, "" for none. Controlled when defined. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Whether pressing the chosen item again clears it. Default false: one stays chosen. */
  deselectable?: boolean;
}

export interface SketchToggleGroupMultipleProps extends ToggleGroupBase {
  type: "multiple";
  /** The chosen items' values. Controlled when defined. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  deselectable?: never;
}

export type SketchToggleGroupProps = SketchToggleGroupSingleProps | SketchToggleGroupMultipleProps;

/* @__PURE__ */
export const SketchToggleGroup = forwardRef<HTMLDivElement, SketchToggleGroupProps>(function SketchToggleGroup(
  props,
  ref,
) {
  const {
    type,
    value: valueProp,
    defaultValue,
    onValueChange,
    deselectable = false,
    size = "md",
    disabled,
    style,
    children,
    ...rest
  } = props as ToggleGroupBase & {
    type: "single" | "multiple";
    value?: string | string[];
    defaultValue?: string | string[];
    onValueChange?: (value: string | string[]) => void;
    deselectable?: boolean;
  };
  const [value, setValue] = useControllable<string | string[]>(
    valueProp,
    defaultValue ?? (type === "multiple" ? [] : ""),
    onValueChange,
  );
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) => {
      const out: SVGElement[] = [
        rc.rectangle(2, 2, w - 4, h - 4, {
          roughness: roughness.interactive,
          stroke: disabled ? colors.muted : colors.fg,
          strokeWidth: strokes.interactive,
        }),
      ];
      // The dividers are the group's own: one drawn line at each seam, running the full height
      // from line to line. A seam beside the chosen item is left out, so it never doubles up
      // with that item's fill.
      const items = Array.from(nodeRef.current?.querySelectorAll<HTMLElement>("button") ?? []);
      items.forEach((item, i) => {
        if (i === 0 || item.dataset.state === "on" || items[i - 1].dataset.state === "on") return;
        out.push(
          rc.line(item.offsetLeft, 2, item.offsetLeft, h - 2, {
            roughness: roughness.line,
            stroke: disabled ? colors.muted : colors.fg,
            strokeWidth: strokes.surface,
          }),
        );
      });
      return out;
    },
    [disabled, JSON.stringify(value)],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref, nodeRef), [boxRef, ref]);

  const shared = {
    ...rest,
    ref: setRef,
    disabled,
    "data-size": size,
    "data-disabled": disabled ? "" : undefined,
    style: {
      position: "relative" as const,
      display: "inline-flex",
      alignItems: "stretch",
      maxWidth: "100%",
      padding: space[1],
      ...style,
    },
  };
  const body = (
    <SizeContext.Provider value={size}>
      <svg {...svgProps} />
      {children}
    </SizeContext.Provider>
  );

  return type === "multiple" ? (
    <ToggleGroup.Root {...shared} type="multiple" value={value as string[]} onValueChange={setValue}>
      {body}
    </ToggleGroup.Root>
  ) : (
    <ToggleGroup.Root
      {...shared}
      type="single"
      value={value as string}
      onValueChange={(next: string) => {
        if (next !== "" || deselectable) setValue(next);
      }}
    >
      {body}
    </ToggleGroup.Root>
  );
});

export interface SketchToggleGroupItemProps extends Omit<ComponentPropsWithoutRef<"button">, "value"> {
  /** Names the segment in the group's `value`. */
  value: string;
}

/* @__PURE__ */
export const SketchToggleGroupItem = forwardRef<HTMLButtonElement, SketchToggleGroupItemProps>(
  function SketchToggleGroupItem({ value, disabled, className, style, children, ...rest }, ref) {
    const size = useContext(SizeContext);
    const sizing = control[size];
    return (
      <ToggleGroup.Item value={value} disabled={disabled} asChild>
        <Segment
          {...rest}
          ref={ref}
          data-size={size}
          className={["sketch-segment", "sketch-interactive", "sketch-kb-focus", className].filter(Boolean).join(" ")}
          style={{
            padding: `${sizing.paddingY} ${sizing.paddingX}`,
            fontSize: sizing.text,
            ...style,
          }}
        >
          {children}
        </Segment>
      </ToggleGroup.Item>
    );
  },
);

type SegmentProps = ComponentPropsWithoutRef<"button"> & { "data-state"?: string };

/** The drawn button. It reads `data-state` and `disabled`, which the behaviour layer sets on it. */
const Segment = /* @__PURE__ */ forwardRef<HTMLButtonElement, SegmentProps>(function Segment(
  { style, children, ...rest },
  ref,
) {
  const on = rest["data-state"] === "on";
  const { disabled } = rest;
  const { boxRef, svgProps } = useSketchBox<HTMLButtonElement>(
    (rc, { w, h }) =>
      on
        ? rc.rectangle(3, 3, w - 6, h - 6, {
            roughness: roughness.interactive,
            fill: disabled ? fills.mid : fills.strong,
            fillStyle: "solid",
            stroke: "none",
          })
        : null,
    [on, disabled],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <button
      {...rest}
      ref={setRef}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 0,
        border: "none",
        background: "none",
        fontFamily: "inherit",
        fontWeight: 700,
        whiteSpace: "nowrap",
        userSelect: "none",
        color: on && !disabled ? colors.bg : colors.fg,
        cursor: disabled ? "default" : "pointer",
        ...style,
      }}
    >
      <svg {...svgProps} />
      {/* Far enough out to clear the group's own line. */}
      {!disabled && <SketchFocusHalo overhang={6} />}
      <span
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          gap: space[2],
          opacity: disabled ? 0.6 : 1,
        }}
      >
        {children}
      </span>
    </button>
  );
});
