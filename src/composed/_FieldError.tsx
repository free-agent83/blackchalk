/**
 * The error line under a field: a small warning mark, then the message. Shared by SketchFormField,
 * SketchFormRow and SketchFileUpload so an error reads the same everywhere. It is plain ink with no
 * underline (an underline reads as a link); the mark and the weight carry it. Internal.
 */
import type { CSSProperties, ReactNode } from "react";
import { SketchIcon } from "../primitives/SketchIcon";
import { colors, space, typography } from "../tokens";

export function FieldError({
  id,
  children,
  role,
  style,
}: {
  id?: string;
  children: ReactNode;
  role?: "alert";
  style?: CSSProperties;
}) {
  return (
    <span
      id={id}
      role={role}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: space[1.5],
        marginTop: space[1.5],
        fontSize: typography.size.sm,
        fontWeight: 700,
        color: colors.fg,
        fontFamily: "inherit",
        ...style,
      }}
    >
      <span aria-hidden="true" style={{ display: "inline-flex", flexShrink: 0, paddingTop: 1 }}>
        <SketchIcon name="warning" size={20} />
      </span>
      <span>{children}</span>
    </span>
  );
}
