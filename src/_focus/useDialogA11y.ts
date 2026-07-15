import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export interface DialogA11yOptions {
  /**
   * Freeze `document.body` scroll while open (default `true`). Set `false` so an
   * embed doesn't touch the host page's scroll — `document.body.style.overflow` is
   * then left untouched. Everything else (focus move/trap, Escape, restore) is
   * unaffected.
   */
  lockScroll?: boolean;
}

/**
 * Modal-dialog accessibility for a portalled overlay: while `open`, it
 *   - locks body scroll (unless `lockScroll: false`),
 *   - moves focus into the panel (first focusable, else the panel itself),
 *   - traps Tab / Shift+Tab inside the panel,
 *   - closes on Escape, and
 *   - restores focus to the previously-focused element on close.
 *
 * The panel element (passed by ref) must be focusable as a fallback — give it
 * `tabIndex={-1}`. `onClose` is read through a ref so re-renders with a fresh
 * inline handler don't re-run the trap (which would clobber the saved focus).
 */
export function useDialogA11y(
  panelRef: RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void,
  { lockScroll = true }: DialogA11yOptions = {},
) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    if (lockScroll) document.body.style.overflow = "hidden";

    // Move focus into the panel (first focusable, else the panel itself).
    // Run synchronously and again on the next frame, in case the panel content
    // mounts/paints a tick late behind the open animation.
    const focusInto = () => {
      if (!panel || panel.contains(document.activeElement)) return;
      const focusables = panel.querySelectorAll<HTMLElement>(FOCUSABLE);
      (focusables[0] ?? panel).focus();
    };
    focusInto();
    const raf = requestAnimationFrame(focusInto);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const focusables = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement,
      );
      if (focusables.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement;
      if (e.shiftKey) {
        if (active === first || !panel.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    // Capture phase so the trap runs before content handlers.
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown, true);
      if (lockScroll) document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, panelRef, lockScroll]);
}
