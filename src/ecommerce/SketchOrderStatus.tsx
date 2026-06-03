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
