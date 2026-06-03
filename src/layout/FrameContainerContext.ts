import { createContext, useContext } from "react";

export const FrameContainerContext = createContext<HTMLElement | null>(null);
export const useFrameContainer = () => useContext(FrameContainerContext);
