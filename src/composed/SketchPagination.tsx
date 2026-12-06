/**
 * Page navigator: previous and next buttons around numbered page buttons, with the long middle
 * collapsed to ellipses. `value` (1-based) / `defaultValue` / `onValueChange(page)`; the current
 * page carries `aria-current="page"`. Not for a location trail, use SketchBreadcrumb.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { colors, fills, space, type SketchControlSize } from "../tokens";
import { SketchButton } from "../primitives";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";

export type SketchPaginationSize = SketchControlSize;

export interface SketchPaginationProps extends Omit<ComponentPropsWithoutRef<"nav">, "onChange" | "defaultValue"> {
  totalPages: number;
  /** The current page, from 1. Controlled when defined. */
  value?: number;
  /** The page shown first, when uncontrolled. Default 1. */
  defaultValue?: number;
  onValueChange?: (page: number) => void;
  /** Default "md". */
  size?: SketchPaginationSize;
  /** @deprecated Use `value`. */
  currentPage?: number;
  /** @deprecated Use `onValueChange`. */
  onPageChange?: (page: number) => void;
}

// Square-ish page buttons: a floor on the width so "1" and "12" line up in a row.
const MIN_WIDTH = "2.5em";

/* @__PURE__ */
export const SketchPagination = forwardRef<HTMLElement, SketchPaginationProps>(function SketchPagination(
  { totalPages, value, defaultValue, onValueChange, size = "md", currentPage, onPageChange, className, style, "aria-label": ariaLabel = "Pagination", ...rest },
  ref,
) {
  if (currentPage !== undefined || onPageChange !== undefined) {
    warnOnce("SketchPagination.legacy", "SketchPagination `currentPage` / `onPageChange` are deprecated; use `value` / `onValueChange`. They are removed at 1.0.");
  }
  // Legacy: controlled only when both currentPage and onPageChange were given.
  const legacyControlled = currentPage !== undefined && onPageChange !== undefined;
  const [raw, setPage] = useControllable<number>(value ?? (legacyControlled ? currentPage : undefined), defaultValue ?? currentPage ?? 1, (p) => {
    onValueChange?.(p);
    onPageChange?.(p);
  });
  const current = Math.min(Math.max(1, raw), Math.max(1, totalPages));

  const goTo = (p: number) => setPage(Math.min(totalPages, Math.max(1, p)));

  const pages: (number | string)[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= current - 1 && i <= current + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      data-size={size}
      className={className}
      {...rest}
      style={{ display: "flex", alignItems: "center", gap: space[1], fontFamily: "inherit", ...style }}
    >
      <SketchButton size={size} aria-label="Previous page" disabled={current <= 1} onClick={() => goTo(current - 1)} style={{ minWidth: MIN_WIDTH }}>
        &lsaquo;
      </SketchButton>

      {pages.map((page, i) =>
        typeof page === "string" ? (
          <span key={`ellipsis-${i}`} aria-hidden="true" style={{ padding: `0 ${space[1]}`, color: colors.muted }}>
            ...
          </span>
        ) : (
          <SketchButton
            key={page}
            size={size}
            onClick={() => goTo(page)}
            fill={page === current ? fills.mid : undefined}
            aria-label={`Page ${page}`}
            aria-current={page === current ? "page" : undefined}
            data-state={page === current ? "active" : "inactive"}
            style={{ minWidth: MIN_WIDTH, fontWeight: page === current ? 700 : 400 }}
          >
            {page}
          </SketchButton>
        ),
      )}

      <SketchButton size={size} aria-label="Next page" disabled={current >= totalPages} onClick={() => goTo(current + 1)} style={{ minWidth: MIN_WIDTH }}>
        &rsaquo;
      </SketchButton>
    </nav>
  );
});
