/**
 * What SketchInputGroup tells the SketchInput inside it: draw no box of your own, and take the
 * group's size, state and the wiring a labelled field put on the group. Internal.
 */
import { createContext, useContext } from "react";
import type { SketchControlSize } from "../tokens";

export interface InputGroupContextValue {
  size: SketchControlSize;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

export const InputGroupContext = createContext<InputGroupContextValue | null>(null);
export const useInputGroup = () => useContext(InputGroupContext);
