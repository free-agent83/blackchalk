/**
 * The sums behind SketchResizable, apart from React so they can be tested on their own. Sizes are
 * percentages of the group and always add up to 100. Internal.
 */
export interface PanelLimits {
  defaultSize?: number;
  minSize: number;
  maxSize: number;
}

// Two decimals: enough for a pixel on a wide screen, and no 29.999999999 in callbacks.
const round = (n: number) => Math.round(n * 100) / 100;

/** Panels with a `defaultSize` take it; the others share what is left. Always totals 100. */
export function defaultLayout(panels: readonly PanelLimits[]): number[] {
  const given = panels.reduce((sum, p) => sum + (p.defaultSize ?? 0), 0);
  const unset = panels.filter((p) => p.defaultSize === undefined).length;
  const share = unset ? Math.max(0, 100 - given) / unset : 0;
  const raw = panels.map((p) => p.defaultSize ?? share);
  const total = raw.reduce((a, b) => a + b, 0);
  return raw.map((s) => round(total ? (s * 100) / total : 100 / raw.length));
}

/** How small and large panel `i` may get by moving the handle after it. */
export function handleRange(sizes: readonly number[], panels: readonly PanelLimits[], i: number) {
  const pair = sizes[i] + sizes[i + 1];
  const min = Math.max(panels[i].minSize, pair - panels[i + 1].maxSize);
  const max = Math.min(panels[i].maxSize, pair - panels[i + 1].minSize);
  return { min: round(min), max: round(Math.max(min, max)) };
}

/**
 * The layout with panel `i` set as near to `size` as the limits allow. Only the two panels beside
 * the handle change.
 */
export function resizeAt(sizes: readonly number[], panels: readonly PanelLimits[], i: number, size: number): number[] {
  const { min, max } = handleRange(sizes, panels, i);
  const next = [...sizes];
  next[i] = round(Math.min(max, Math.max(min, size)));
  next[i + 1] = round(sizes[i] + sizes[i + 1] - next[i]);
  return next;
}
