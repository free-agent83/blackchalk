/**
 * Click-triggered menu anchored to any trigger element: the simple wrapper over the
 * SketchDropdownMenu parts, for a short list of plain actions.
 *
 *   <SketchDropdown aria-label="Options" trigger={<SketchButton>Options</SketchButton>}>
 *     <SketchDropdownMenuItem onSelect={edit}>Edit</SketchDropdownMenuItem>
 *     <SketchDropdownMenuItem onSelect={remove}>Delete</SketchDropdownMenuItem>
 *   </SketchDropdown>
 *
 * Children are menu entries (the SketchDropdownMenu parts). A SketchListItem with an `onClick`
 * is still accepted and becomes an item. It opens on click, Enter, Space or ArrowDown, moves
 * with the arrow keys, and closes on a choice, Escape or an outside click, returning focus to
 * the trigger. Use the parts directly for submenus, checkbox or radio items, shortcuts and
 * labels.
 * Not for choosing a form value (SketchSelect, SketchCombobox) or arbitrary panel content
 * (SketchPopover).
 */
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import {
  SketchDropdownMenu,
  SketchDropdownMenuTrigger,
  SketchDropdownMenuContent,
  SketchDropdownMenuItem,
} from "./SketchDropdownMenu";
import { SketchListItem } from "./SketchListItem";
import { colors, typography } from "../tokens";

export interface SketchDropdownProps {
  /** What opens the menu. An element (a SketchButton) is used as is; anything else is wrapped in a button. */
  trigger: ReactNode;
  children: ReactNode;
  /** Accessible name for the trigger (e.g. when it's an icon). */
  "aria-label"?: string;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Which side of the trigger to open on. Default "bottom". */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment against the trigger. Default "start". */
  align?: "start" | "center" | "end";
  /** Portal target; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
}

/** The pre-0.6 menu entries were SketchListItems with an `onClick`; keep them working. */
const asItem = (child: ReactNode): ReactNode => {
  if (isValidElement(child) && child.type === SketchListItem) {
    const { onClick, children } = child.props as { onClick?: () => void; children?: ReactNode };
    return (
      <SketchDropdownMenuItem key={child.key} onSelect={() => onClick?.()}>
        {children}
      </SketchDropdownMenuItem>
    );
  }
  return child;
};

export const SketchDropdown = ({
  trigger,
  children,
  "aria-label": ariaLabel,
  open,
  defaultOpen,
  onOpenChange,
  side,
  align,
  container,
}: SketchDropdownProps) => (
  <SketchDropdownMenu open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
    <SketchDropdownMenuTrigger aria-label={ariaLabel}>
      {isValidElement(trigger) ? (
        (trigger as ReactElement)
      ) : (
        // A bare string or fragment still needs a real button to carry the menu's keys.
        // eslint-disable-next-line no-restricted-syntax
        <button
          type="button"
          className="sketch-interactive sketch-kb-focus"
          style={{
            cursor: "pointer",
            border: "none",
            background: "none",
            padding: 0,
            fontFamily: "inherit",
            fontSize: typography.size.md,
            color: colors.fg,
          }}
        >
          {trigger}
        </button>
      )}
    </SketchDropdownMenuTrigger>
    <SketchDropdownMenuContent side={side} align={align} container={container}>
      {Children.map(children, asItem)}
    </SketchDropdownMenuContent>
  </SketchDropdownMenu>
);
