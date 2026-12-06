/**
 * Named parts for the dialog family (SketchDialog, SketchModal, SketchDrawer). Internal: each
 * public component re-exports them under its own name. A title names the panel and a
 * description describes it (aria-labelledby / aria-describedby are wired by id); a close
 * button inside the panel closes it.
 */
import { createElement, forwardRef, type ComponentPropsWithoutRef, type ElementType, type ReactElement } from "react";
import { useDialogKit, usePartRegistration } from "./SketchDialogLayer";
import { SketchIcon } from "../primitives/SketchIcon";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { colors, space, typography } from "../tokens";

export interface SketchDialogTitleProps extends ComponentPropsWithoutRef<"span"> {
  /** The element to render. Default "span"; use "h2" where the panel is a page section. */
  as?: ElementType;
}

/* @__PURE__ */
export const SketchDialogTitle = forwardRef<HTMLElement, SketchDialogTitleProps>(function SketchDialogTitle(
  { as = "span", style, ...rest },
  ref,
) {
  usePartRegistration("title");
  const kit = useDialogKit();
  return (
    <kit.Title asChild>
      {createElement(as, {
        ref,
        ...rest,
        style: {
          margin: 0,
          fontSize: typography.size.lg,
          fontWeight: 700,
          color: colors.fg,
          ...style,
        },
      })}
    </kit.Title>
  );
});

export interface SketchDialogDescriptionProps extends ComponentPropsWithoutRef<"p"> {
  as?: ElementType;
}

/* @__PURE__ */
export const SketchDialogDescription = forwardRef<HTMLElement, SketchDialogDescriptionProps>(
  function SketchDialogDescription({ as = "p", style, ...rest }, ref) {
    usePartRegistration("description");
    const kit = useDialogKit();
    return (
      <kit.Description asChild>
        {createElement(as, {
          ref,
          ...rest,
          style: {
            margin: `0 0 ${space[3]}`,
            fontSize: typography.size.sm,
            color: colors.muted,
            ...style,
          },
        })}
      </kit.Description>
    );
  },
);

/** A button inside the panel that closes it, e.g. "Cancel". One element child. */
export const SketchDialogClose = ({ children }: { children: ReactElement }) => {
  const kit = useDialogKit();
  return <kit.Close asChild>{children}</kit.Close>;
};

/** The round close button of a header. Draws its own focus halo; no CSS outline. */
export const SketchDialogCloseButton = ({ color }: { color?: string }) => {
  const kit = useDialogKit();
  return (
  <kit.Close asChild>
    {/* eslint-disable-next-line no-restricted-syntax */}
    <button
      type="button"
      className="sketch-interactive sketch-kb-focus"
      aria-label="Close"
      style={{
        position: "relative",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        padding: space[1],
        border: "none",
        background: "none",
        color: color ?? "inherit",
      }}
    >
      <SketchFocusHalo overhang={2} />
      <SketchIcon name="close" size={18} />
    </button>
  </kit.Close>
  );
};

