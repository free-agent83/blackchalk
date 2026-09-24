import { useState, useEffect } from "react";
import { colors, fills, space, typography } from "../tokens";
import { SketchButton } from "../primitives";

interface SketchPaginationProps {
  /** Active page. Optional — without an onPageChange the component tracks it itself. */
  currentPage?: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
}

export const SketchPagination = ({ currentPage, totalPages, onPageChange }: SketchPaginationProps) => {
  const [internalPage, setInternalPage] = useState(currentPage ?? 1);
  // Controlled only when both currentPage and onPageChange are supplied; else the
  // pager navigates on its own so the page numbers respond in a static sketch.
  const isControlled = currentPage !== undefined && onPageChange !== undefined;
  const current = isControlled ? currentPage! : internalPage;

  useEffect(() => {
    if (isControlled) setInternalPage(currentPage!);
  }, [currentPage, isControlled]);

  const goTo = (p: number) => {
    const clamped = Math.min(totalPages, Math.max(1, p));
    if (!isControlled) setInternalPage(clamped);
    onPageChange?.(clamped);
  };

  const pages: (number | string)[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= current - 1 && i <= current + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <nav aria-label="Pagination" style={{ display: "flex", alignItems: "center", gap: space[1], fontFamily: "inherit" }}>
      <div style={{ width: 36, height: 32 }}>
        <SketchButton aria-label="Previous page" disabled={current <= 1} onClick={() => goTo(current - 1)} style={{ fontSize: typography.size.sm }}>
          &lsaquo;
        </SketchButton>
      </div>

      {pages.map((page, i) =>
        typeof page === "string" ? (
          <span key={`ellipsis-${i}`} aria-hidden="true" style={{ padding: `0 ${space[1]}`, color: colors.muted, fontSize: typography.size.md }}>
            ...
          </span>
        ) : (
          <div key={page} style={{ width: 36, height: 32 }}>
            <SketchButton
              onClick={() => goTo(page)}
              fill={page === current ? fills.mid : undefined}
              aria-label={`Page ${page}`}
              aria-current={page === current ? "page" : undefined}
              style={{ fontSize: typography.size.sm, fontWeight: page === current ? 700 : 400 }}
            >
              {page}
            </SketchButton>
          </div>
        ),
      )}

      <div style={{ width: 36, height: 32 }}>
        <SketchButton aria-label="Next page" disabled={current >= totalPages} onClick={() => goTo(current + 1)} style={{ fontSize: typography.size.sm }}>
          &rsaquo;
        </SketchButton>
      </div>
    </nav>
  );
};
