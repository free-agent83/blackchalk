/**
 * Controlled or uncontrolled state (docs/contract.md, section 3). A control is controlled when
 * its value prop is defined; it then renders from the prop and never from a local copy. Otherwise
 * it keeps its own state, seeded from `defaultValue`.
 */
import { useCallback, useRef, useState } from "react";

export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void, boolean] {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const latest = useRef({ controlled, onChange });
  latest.current = { controlled, onChange };
  const set = useCallback((next: T) => {
    if (!latest.current.controlled) setInner(next);
    latest.current.onChange?.(next);
  }, []);
  return [current, set, controlled];
}
