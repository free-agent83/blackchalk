/**
 * How a navigation item becomes a link, defined once for Sidebar items, Breadcrumb crumbs and
 * TabBar items. An item with an `href` renders as `<a href>`; `as` swaps in any element or
 * component (a router's `Link`, say) and receives `href` as a prop; with neither, the item
 * renders as the `fallback` element (a `<button>`, usually).
 */
import type { ElementType } from "react";

export interface SketchLinkable {
  /** Makes the item a link. */
  href?: string;
  /** Render as another element or component, e.g. a router `Link`. It gets `href` as a prop. */
  as?: ElementType;
}

export function linkTag(item: SketchLinkable, fallback: ElementType): ElementType {
  return item.as ?? (item.href !== undefined ? "a" : fallback);
}

/** Props a tag needs from the item: `type="button"` on a button, `href` on anything linked. */
export function linkProps(item: SketchLinkable, tag: ElementType): { type?: "button"; href?: string } {
  if (tag === "button") return { type: "button" };
  return item.href !== undefined ? { href: item.href } : {};
}
