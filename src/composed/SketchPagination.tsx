import { colors, fills } from "../tokens";
import { SketchButton } from "../primitives";

interface SketchPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const SketchPagination = ({ currentPage, totalPages, onPageChange }: SketchPaginationProps) => {
  const pages: (number | string)[] = [];

  // Build page numbers with ellipsis
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        fontFamily: "inherit",
      }}
    >
      <div style={{ width: 36, height: 32 }}>
        <SketchButton
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          style={{ fontSize: "0.85rem" }}
        >
          &lsaquo;
        </SketchButton>
      </div>

      {pages.map((page, i) =>
        typeof page === "string" ? (
          <span
            key={`ellipsis-${i}`}
            style={{ padding: "0 4px", color: colors.muted, fontSize: "0.9rem" }}
          >
            ...
          </span>
        ) : (
          <div key={page} style={{ width: 36, height: 32 }}>
            <SketchButton
              onClick={() => onPageChange(page)}
              fill={page === currentPage ? fills.mid : undefined}
              style={{
                fontSize: "0.85rem",
                fontWeight: page === currentPage ? 700 : 400,
              }}
            >
              {page}
            </SketchButton>
          </div>
        ),
      )}

      <div style={{ width: 36, height: 32 }}>
        <SketchButton
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          style={{ fontSize: "0.85rem" }}
        >
          &rsaquo;
        </SketchButton>
      </div>
    </div>
  );
};
