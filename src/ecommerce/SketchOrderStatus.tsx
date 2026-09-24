/**
 * Horizontal dot-stepper mapping fulfilment steps to a current position; a thin wrapper around SketchStepper.
 * Not for the generic stepper, use SketchStepper directly instead.
 * `steps` defaults to Placed/Confirmed/Shipped/Delivered; `currentStep` (default 0) has no change handler.
 */
import { SketchStepper } from "../composed";

interface SketchOrderStatusProps {
  steps?: string[];
  currentStep?: number;
  style?: React.CSSProperties;
}

export const SketchOrderStatus = ({
  steps = ["Placed", "Confirmed", "Shipped", "Delivered"],
  currentStep = 0,
  style,
}: SketchOrderStatusProps) => (
  <SketchStepper
    steps={steps.map((label) => ({ label }))}
    currentStep={currentStep}
    orientation="horizontal"
    nodeContent="dot"
    style={style}
  />
);
