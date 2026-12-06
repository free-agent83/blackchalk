/**
 * Small helpers the form-field components share (`docs/contract.md`, sections 1 and 3).
 */
import type { SyntheticEvent } from "react";

const warned = new Set<string>();

/** Warns once per key in development only; silent in production builds. */
export function warnOnce(key: string, message: string) {
  if (warned.has(key)) return;
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env;
  if (env?.NODE_ENV === "production") return;
  warned.add(key);
  console.warn(`[blackchalk] ${message}`);
}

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
