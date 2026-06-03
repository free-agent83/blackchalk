import { useCallback, useEffect, useState } from "react";
import { SketchButton, SketchCard } from "../primitives";
import { colors } from "../tokens";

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
        style={{
          padding: "14px 40px 14px 18px",
          fontFamily: "inherit",
          fontSize: "0.95rem",
          color: colors.fg,
          backgroundColor: colors.bg,
        }}
      >
        <span>{message}</span>
        {onClose && (
          <div style={{ position: "absolute", top: 8, right: 8, width: 28 }}>
            <SketchButton onClick={onClose}>×</SketchButton>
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
