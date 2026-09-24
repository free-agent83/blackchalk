/**
 * Fixed-position, auto-dismissing notification card controlled by `visible`/`onClose`.
 * Not for a persistent inline banner, use SketchAlert instead.
 * Also exports `useSketchToast`, a hook (not a component) for wiring up the show/hide state this component needs.
 */
import { useCallback, useEffect, useState } from "react";
import { SketchButton, SketchCard, SketchIcon } from "../primitives";
import { space, typography } from "../tokens";

interface SketchToastProps {
  message: string;
  visible: boolean;
  onClose?: () => void;
  duration?: number;
}

export const SketchToast = ({
  message,
  visible,
  onClose,
  duration = 3000,
}: SketchToastProps) => {
  useEffect(() => {
    if (!visible || !onClose) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [visible, onClose, duration]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        minWidth: 280,
        maxWidth: 480,
      }}
    >
      <SketchCard
        surface
        style={{
          padding: `${space[3.5]} ${space[10]} ${space[3.5]} ${space[5]}`,
          fontFamily: "inherit",
          fontSize: typography.size.md,
        }}
      >
        <span>{message}</span>
        {onClose && (
          <div style={{ position: "absolute", top: 4, right: 6 }}>
            <SketchButton
              variant="tertiary"
              onClick={onClose}
              aria-label="Dismiss"
              style={{ display: "flex", alignItems: "center", padding: space[2] }}
            >
              <SketchIcon name="close" size={16} />
            </SketchButton>
          </div>
        )}
      </SketchCard>
    </div>
  );
};

export function useSketchToast(defaultDuration = 3000) {
  const [state, setState] = useState({ visible: false, message: "" });

  const show = useCallback((message: string) => {
    setState({ visible: true, message });
  }, []);

  const hide = useCallback(() => {
    setState((prev) => ({ ...prev, visible: false }));
  }, []);

  const toastProps: SketchToastProps = {
    message: state.message,
    visible: state.visible,
    onClose: hide,
    duration: defaultDuration,
  };

  return { show, hide, toastProps };
}
