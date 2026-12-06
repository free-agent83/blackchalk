/**
 * Small helpers the form-field components share (`docs/contract.md`, sections 1 and 3).
 */
import type { SyntheticEvent } from "react";

export { warnOnce } from "../_util/warnOnce";

/** Calls each handler in order with the same event; skips the undefined ones. */
export function callAll<E extends SyntheticEvent>(...handlers: (((e: E) => void) | undefined)[]) {
  return (e: E) => {
    for (const h of handlers) h?.(e);
  };
}

/** Joins the ids of the elements that describe a control (`aria-describedby`). */
export function joinIds(...ids: (string | undefined | false)[]): string | undefined {
  const out = ids.filter(Boolean).join(" ");
  return out || undefined;
}
