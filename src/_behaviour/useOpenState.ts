/**
 * Open state for a disclosure that can be controlled (`open`) or uncontrolled (`defaultOpen`),
 * per docs/contract.md section 3. `onClose` is the older convenience callback some overlays
 * keep for 0.x: it fires alongside `onOpenChange(false)`.
 */
import { useCallback, useRef, useState } from "react";

export interface OpenStateProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
}

export function useOpenState({ open, defaultOpen = false, onOpenChange, onClose }: OpenStateProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const controlled = open !== undefined;
  // Read through a ref so a fresh inline handler never changes the setter's identity.
  const latest = useRef({ controlled, onOpenChange, onClose });
  latest.current = { controlled, onOpenChange, onClose };
  const setOpen = useCallback((next: boolean) => {
    const { controlled: c, onOpenChange: change, onClose: close } = latest.current;
    if (!c) setInternal(next);
    change?.(next);
    if (!next) close?.();
  }, []);
  return [controlled ? open : internal, setOpen] as const;
}
