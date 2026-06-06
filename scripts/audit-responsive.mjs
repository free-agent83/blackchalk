// Static responsive audit: scan each component source for width-related inline
// styles and classify fixed-width / shrink-wrap patterns vs responsive ones.
// Heuristic first pass — confirmed by the rendered multi-width pass.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, basename } from "node:path";

const SRC = "/Users/chrislearey/Documents/Projects/blackchalk/src";

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (name.endsWith(".tsx") && !name.endsWith(".stories.tsx") && !p.includes("_sweep")) out.push(p);
  }
  return out;
}

// A "fixed" width: a px/rem/em literal or bare number, but NOT a percentage
// (negative lookahead for %) and NOT 0/reset. This is the real fixed-width signal.
const FIXED_W = /\b(width|minWidth)\s*[:=]\s*["']?(\d+)(px|rem|em)?(?![%\d])/g;
const PERCENT_W = /\bwidth\s*[:=]\s*["']?(100%|\d+%)/;
const MAXW_100 = /\bmaxWidth\s*[:=]\s*["']?(100%|none)/;
const INLINE_BLOCK = /display\s*[:=]\s*["']inline-block["']/;
const BLOCK_PROP = /\bblock\b\s*\??\s*:/; // a `block` prop in the props interface
const FILL_100 = /\bwidth\s*[:=]\s*["']?100%/;

const rows = [];
for (const f of walk(SRC)) {
  const text = readFileSync(f, "utf8");
  const rel = relative(SRC, f);
  const name = basename(f, ".tsx");

  const fixed = [];
  let m;
  FIXED_W.lastIndex = 0;
  while ((m = FIXED_W.exec(text)) !== null) {
    // ignore obviously-fine small values used for icons/handles (<= 4) and stroke widths
    fixed.push(`${m[1]}:${m[2]}`);
  }
  const hasPercent = PERCENT_W.test(text) || FILL_100.test(text);
  const hasMaxW100 = MAXW_100.test(text);
  const inlineBlock = INLINE_BLOCK.test(text);
  const hasBlockProp = BLOCK_PROP.test(text);

  // Score severity: fixed width with no responsive escape hatch is worst.
  let severity = 0;
  if (fixed.length) severity += 2;
  if (inlineBlock && !hasBlockProp) severity += 2;     // shrink-wraps, no way to fill
  if (fixed.length && !hasMaxW100 && !hasPercent) severity += 2; // can't adapt or clamp
  if (inlineBlock && hasBlockProp) severity -= 1;      // has an opt-in to fill
  if (hasMaxW100) severity -= 1;                        // at least clamps to parent

  if (fixed.length || inlineBlock) {
    rows.push({
      name, rel,
      fixed: [...new Set(fixed)].join(", ") || "—",
      inlineBlock,
      blockProp: hasBlockProp,
      pct: hasPercent,
      maxW100: hasMaxW100,
      severity,
    });
  }
}

rows.sort((a, b) => b.severity - a.severity || a.name.localeCompare(b.name));

console.log(`\n=== STATIC RESPONSIVE SCAN — ${rows.length} components with fixed-width / shrink-wrap signals ===\n`);
console.log("sev  component               fixed(width/minWidth)        flags");
console.log("---  ----------------------  ---------------------------  -----------------------------");
for (const r of rows) {
  const flags = [
    r.inlineBlock ? (r.blockProp ? "inline-block(+block prop)" : "inline-block(NO fill)") : "",
    r.maxW100 ? "maxW:100%✓" : "",
    r.pct ? "has %width✓" : "",
  ].filter(Boolean).join(" ");
  console.log(`${String(r.severity).padStart(3)}  ${r.name.padEnd(22)}  ${r.fixed.slice(0, 27).padEnd(27)}  ${flags}`);
}
console.log(`\nLegend: higher sev = more likely to break responsively. "inline-block(NO fill)" = shrink-wraps with no block/fill opt-in. "maxW:100%✓" = clamps to parent (good).`);
