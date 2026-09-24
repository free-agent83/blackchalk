/**
 * Context carrying the DOM element SketchFrame renders its clipped inner region into.
 * SketchFrame is the sole provider; descendants read the element with the `useFrameContainer` hook, for example to anchor a portal inside the frame instead of `document.body`.
 */
import { createContext, useContext } from "react";

export const FrameContainerContext = createContext<HTMLElement | null>(null);
export const useFrameContainer = () => useContext(FrameContainerContext);
