/**
 * The layer SketchDialog, SketchModal and SketchDrawer share: a Radix Dialog (focus trap and
 * return, Escape, outside click, aria-modal, scroll lock) drawn as a blackchalk surface, with
 * motion enter and exit. Internal: the three public components choose the placement, the
 * motion and the look, and pass their panel as children.
 *
 * Embedding: the layer portals to `container`, else the nearest SketchPortalProvider, else
 * `document.body`, and carries the nearest theme into the portal. `lockScroll={false}` leaves
 * the page's scroll alone (an embed, a phone frame) by drawing its own backdrop instead of
 * Radix's scroll-locking one.
 */
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { Dialog } from "./index";
import { useOpenState, type OpenStateProps } from "./useOpenState";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { sketchPanelSpring } from "../animations";
import { colors } from "../tokens";

/**
 * Which Radix dialog the panel belongs to. Dialog and AlertDialog keep separate state, so the
 * surface and the named parts must use the pieces that match their root.
 */
export type DialogKit = Pick<typeof Dialog, "Portal" | "Overlay" | "Content" | "Title" | "Description" | "Close">;
const DialogKitContext = createContext<DialogKit>(Dialog);
export const useDialogKit = () => useContext(DialogKitContext);

/** Which named parts the panel has, so the layer can name and describe it correctly. */
interface PartsContextValue {
  addTitle: () => () => void;
  addDescription: () => () => void;
}
const PartsContext = createContext<PartsContextValue | null>(null);

/** Called by a title or description part: tells the layer it exists while mounted. */
export function usePartRegistration(kind: "title" | "description") {
  const parts = useContext(PartsContext);
  useLayoutEffect(() => (kind === "title" ? parts?.addTitle() : parts?.addDescription()), [parts, kind]);
}

const VISUALLY_HIDDEN: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

type MotionTarget = Record<string, number | string>;
export interface PanelMotion {
  initial: MotionTarget;
  animate: MotionTarget;
  exit: MotionTarget;
}

export interface SketchDialogSurfaceProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "dir"> {
  isOpen: boolean;
  /** The Radix dialog this surface is inside. Default Dialog. */
  kit?: DialogKit;
  /** Block the page behind (focus trap, inert page, outside click closes). */
  modal?: boolean;
  /** Draw the dimmed backdrop. Only with `modal`. */
  backdrop?: boolean;
  container?: Element | null;
  /** Freeze the page's scroll while open. Default true. */
  lockScroll?: boolean;
  /** Where the panel sits (position, size) and how it moves in. */
  panelStyle: CSSProperties;
  panelMotion: PanelMotion;
  zIndex: number;
  /** Outside clicks and focus moves close the layer. Default true when modal. */
  dismissOnOutside?: boolean;
  children?: ReactNode;
}

/** The portalled, drawn and animated panel; the Radix root around it holds the open state. */
/* @__PURE__ */
export const SketchDialogSurface = forwardRef<HTMLDivElement, SketchDialogSurfaceProps>(function SketchDialogSurface(
  {
    isOpen,
    kit = Dialog,
    modal = true,
    backdrop = true,
    container,
    lockScroll = true,
    panelStyle,
    panelMotion,
    zIndex,
    dismissOnOutside,
    style,
    children,
    "aria-label": ariaLabel,
    ...rest
  },
  ref,
) {
  const target = useResolvedPortalContainer(container);
  const [titles, setTitles] = useState(0);
  const [descriptions, setDescriptions] = useState(0);
  const parts = useMemo<PartsContextValue>(
    () => ({
      addTitle: () => {
        setTitles((n) => n + 1);
        return () => setTitles((n) => n - 1);
      },
      addDescription: () => {
        setDescriptions((n) => n + 1);
        return () => setDescriptions((n) => n - 1);
      },
    }),
    [],
  );
  const dismiss = dismissOnOutside ?? modal;
  const keepOpen = useCallback((e: Event) => e.preventDefault(), []);
  // Radix returns focus only to a Dialog trigger. A layer opened from `open` alone (an external
  // button, a menu item) has none, so remember what had focus and give it back on close.
  const returnTo = useRef<Element | null>(null);
  const rememberFocus = useCallback(() => {
    returnTo.current = document.activeElement;
  }, []);
  const restoreFocus = useCallback(() => {
    const el = returnTo.current;
    returnTo.current = null;
    if (el instanceof HTMLElement && el !== document.body && el.isConnected) el.focus();
  }, []);

  const overlayStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    backgroundColor: colors.overlay,
    zIndex,
    pointerEvents: "auto",
  };
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };

  return (
    <DialogKitContext.Provider value={kit}>
      <kit.Portal forceMount container={target as HTMLElement | null}>
        {/* A real element for Radix's portal to clone onto; it generates no box. */}
        <div style={{ display: "contents" }}>
          <AnimatePresence>
            {isOpen && (
              <PortalThemeScope key="layer">
                {modal && lockScroll && (
                  // The overlay is what carries Radix's scroll lock, so it renders without a
                  // backdrop too, as an invisible, click-through layer.
                  <kit.Overlay asChild forceMount>
                    {backdrop ? (
                      <motion.div {...fade} data-backdrop="" style={overlayStyle} />
                    ) : (
                      <div data-scroll-lock="" style={{ position: "fixed", inset: 0, zIndex, pointerEvents: "none" }} />
                    )}
                  </kit.Overlay>
                )}
                {modal && backdrop && !lockScroll && <motion.div {...fade} data-backdrop="" style={overlayStyle} />}
                <kit.Content
                  asChild
                  forceMount
                  ref={ref}
                  onInteractOutside={dismiss ? undefined : keepOpen}
                  onOpenAutoFocus={rememberFocus}
                  onCloseAutoFocus={restoreFocus}
                  // No description part means no description: say so rather than point at nothing.
                  {...(descriptions > 0 ? {} : { "aria-describedby": rest["aria-describedby"] })}
                  {...rest}
                >
                  <motion.div
                    initial={panelMotion.initial}
                    animate={panelMotion.animate}
                    exit={panelMotion.exit}
                    transition={sketchPanelSpring}
                    style={{
                      position: "fixed",
                      outline: "none",
                      pointerEvents: "auto",
                      fontFamily: "inherit",
                      zIndex: zIndex + 1,
                      ...panelStyle,
                      ...style,
                    }}
                  >
                    <PartsContext.Provider value={parts}>
                      {/* aria-label names the panel through a hidden title; with neither, Radix says so. */}
                      {ariaLabel && titles === 0 && (
                        <kit.Title asChild>
                          <span style={VISUALLY_HIDDEN}>{ariaLabel}</span>
                        </kit.Title>
                      )}
                      {children}
                    </PartsContext.Provider>
                  </motion.div>
                </kit.Content>
              </PortalThemeScope>
            )}
          </AnimatePresence>
        </div>
      </kit.Portal>
    </DialogKitContext.Provider>
  );
});

export interface SketchDialogLayerProps
  extends OpenStateProps,
    Omit<SketchDialogSurfaceProps, "isOpen" | "kit"> {
  /** One element that opens the layer; it receives the handlers and `aria-expanded`. */
  trigger?: ReactElement;
}

/* @__PURE__ */
export const SketchDialogLayer = forwardRef<HTMLDivElement, SketchDialogLayerProps>(function SketchDialogLayer(
  { open, defaultOpen, onOpenChange, onClose, trigger, modal = true, ...rest },
  ref,
) {
  const [isOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange, onClose });
  return (
    <Dialog.Root open={isOpen} onOpenChange={setOpen} modal={modal}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <SketchDialogSurface ref={ref} isOpen={isOpen} modal={modal} {...rest} />
    </Dialog.Root>
  );
});
