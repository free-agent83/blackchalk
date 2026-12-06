/**
 * Open state for a disclosure that can be controlled (`open`) or uncontrolled (`defaultOpen`),
 * per docs/contract.md section 3. A thin layer over `useControllable`: `onClose` is the older
 * convenience callback some overlays keep for 0.x, fired alongside `onOpenChange(false)`.
 */
import { useCallback, useRef } from "react";
import { useControllable } from "../_util/useControllable";

export interface OpenStateProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
}

export function useOpenState({ open, defaultOpen = false, onOpenChange, onClose }: OpenStateProps) {
  // Read through a ref so a fresh inline handler never changes the setter's identity.
  const latest = useRef({ onOpenChange, onClose });
  latest.current = { onOpenChange, onClose };
  const report = useCallback((next: boolean) => {
    latest.current.onOpenChange?.(next);
    if (!next) latest.current.onClose?.();
  }, []);
  const [current, setOpen] = useControllable(open, defaultOpen, report);
  return [current, setOpen] as const;
}
