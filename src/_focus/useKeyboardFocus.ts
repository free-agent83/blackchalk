import { useCallback, useRef, useState } from "react";

/**
 * Tracks input modality so an on-brand focus indicator can be shown for
 * KEYBOARD focus only — never lingering after a mouse/touch press.
 *
 * We deliberately do NOT lean on CSS :focus-visible: Chromium treats a pointer
 * click on a `tabindex` <div> as focus-visible, which would leave the hand-drawn
 * halo visible after the pointer is released (the bug we hit on SketchSlider).
 *
 * Wire it to the focusable element:
 *   const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
 *   <div
 *     {...focusBind}
 *     onKeyDown={(e) => { revealFocus(); ...your key handling }}
 *   >
 *     <SketchFocusHalo visible={keyboardFocus} />
 *   </div>
 *
 * Spread `focusBind` onto the same element that receives focus. If the pointer
 * press lands on a parent (as with a slider track), spread onPointerDown there
 * instead and pass the rest to the handle.
 */
export function useKeyboardFocus() {
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  // True for the brief window between a pointer press and the focus it triggers.
  const pointerRef = useRef(false);

  const onPointerDown = useCallback(() => {
    pointerRef.current = true;
    // A mouse/touch interaction never shows the halo, even on an already-focused
    // element where no fresh focus event will fire.
    setKeyboardFocus(false);
  }, []);

  const onFocus = useCallback(() => {
    if (!pointerRef.current) setKeyboardFocus(true);
    pointerRef.current = false;
  }, []);

  const onBlur = useCallback(() => {
    setKeyboardFocus(false);
    pointerRef.current = false;
  }, []);

  // Any keyboard interaction reveals the halo, even after a mouse grab — so a
  // user who clicks then switches to the keyboard still gets the cue.
  const revealFocus = useCallback(() => setKeyboardFocus(true), []);

  return {
    keyboardFocus,
    focusBind: { onPointerDown, onFocus, onBlur },
    revealFocus,
  };
}
