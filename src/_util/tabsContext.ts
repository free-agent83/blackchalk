/** Shared by SketchTabs, SketchTabsList, SketchTabsContent and SketchTab (a tab inside a set). */
import { createContext, useContext } from "react";

export interface TabsContextValue {
  /** Unique per tab set: ids and the sliding underline's `layoutId` hang off it. */
  baseId: string;
  value: string | undefined;
  setValue: (value: string) => void;
  orientation: "horizontal" | "vertical";
}

export const TabsContext = createContext<TabsContextValue | null>(null);
export const useTabsContext = () => useContext(TabsContext);

/** Ids can't hold arbitrary characters; values may. */
export const tabDomId = (baseId: string, kind: "tab" | "panel", value: string) =>
  `${baseId}-${kind}-${value.replace(/[^A-Za-z0-9_-]/g, "_")}`;
