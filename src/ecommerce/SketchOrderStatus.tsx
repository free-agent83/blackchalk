/**
 * Horizontal dot-stepper mapping fulfilment steps to a current position; a thin wrapper around SketchStepper.
 * Not for the generic stepper, use SketchStepper directly instead.
 * `steps` defaults to Placed/Confirmed/Shipped/Delivered; `currentStep` (default 0) has no change
 * handler. Forwards its ref to the stepper and passes native props through.
 */
import { forwardRef } from "react";
import { SketchStepper, type SketchStepperProps } from "../composed";

export interface SketchOrderStatusProps extends Omit<SketchStepperProps, "steps" | "orientation" | "nodeContent"> {
  steps?: string[];
}

/* @__PURE__ */
export const SketchOrderStatus = forwardRef<HTMLDivElement, SketchOrderStatusProps>(function SketchOrderStatus(
  { steps = ["Placed", "Confirmed", "Shipped", "Delivered"], currentStep = 0, ...rest },
  ref,
) {
  return (
    <SketchStepper
      ref={ref}
      {...rest}
      steps={steps.map((label) => ({ label }))}
      currentStep={currentStep}
      orientation="horizontal"
      nodeContent="dot"
    />
  );
});
