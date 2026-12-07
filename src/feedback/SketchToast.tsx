/**
 * Notifications in two forms.
 *
 * `SketchToast` is one fixed-position, auto-dismissing card you control with `visible`/`onClose`
 * (wire it up with the `useSketchToast` hook). It forwards its ref and passes native props through
 * (`docs/contract.md`).
 *
 * `SketchToaster` plus `toast()` is the queue: mount `<SketchToaster />` once near the root, then call
 * `toast("Saved")`, `toast.success(...)`, `toast.error(...)`, `toast.info(...)` or `toast.warning(...)`
 * from anywhere (event handlers, async code, outside React). Each call returns an id for
 * `toast.dismiss(id)` (no id dismisses all). Toasts stack, dismiss themselves after `duration`
 * (default 4000ms; `Infinity` keeps one until dismissed), pause while hovered or focused, are
 * `role="status"`, and can carry a `description` and an `action` button.
 *
 * Not for a persistent inline banner, use SketchAlert.
 */
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { SketchButton } from "../primitives/SketchButton";
import { SketchCard } from "../primitives/SketchCard";
import { SketchIcon } from "../primitives/SketchIcon";
import type { IconName } from "../primitives/icon-paths";
import { colors, space, typography } from "../tokens";

/* ---------------------------------------------------------------- single toast */

export interface SketchToastProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  message: ReactNode;
  visible: boolean;
  onClose?: () => void;
  duration?: number;
}

/* @__PURE__ */
export const SketchToast = forwardRef<HTMLDivElement, SketchToastProps>(function SketchToast(
  { message, visible, onClose, duration = 3000, style, ...rest },
  ref,
) {
  useEffect(() => {
    if (!visible || !onClose) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [visible, onClose, duration]);

  if (!visible) return null;

  return (
    <div
      ref={ref}
      role="status"
      data-state="open"
      {...rest}
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        minWidth: 280,
        maxWidth: 480,
        ...style,
      }}
    >
      <SketchCard
        surface
        style={{
          // The right padding clears the close button with room to spare, so a message never runs into it.
          padding: `${space[3.5]} calc(${space[10]} + ${space[3]}) ${space[3.5]} ${space[5]}`,
          fontFamily: "inherit",
          fontSize: typography.size.md,
        }}
      >
        <span>{message}</span>
        {onClose && (
          // Centred on the card's height, so it sits level with a one-line message.
          <div style={{ position: "absolute", top: "50%", right: space[1.5], transform: "translateY(-50%)" }}>
            <SketchButton
              variant="tertiary"
              onClick={onClose}
              aria-label="Dismiss"
              style={{ display: "flex", alignItems: "center", padding: space[1.5] }}
            >
              <SketchIcon name="close" size={20} />
            </SketchButton>
          </div>
        )}
      </SketchCard>
    </div>
  );
});

export function useSketchToast(defaultDuration = 3000) {
  const [state, setState] = useState<{ visible: boolean; message: ReactNode }>({ visible: false, message: "" });

  const show = useCallback((message: ReactNode) => {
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

/* ------------------------------------------------------------------- the queue */

export type SketchToastVariant = "default" | "success" | "error" | "info" | "warning";

export interface SketchToastAction {
  label: string;
  onClick: () => void;
}

export interface SketchToastOptions {
  /** Reuse an id to replace the toast that has it instead of stacking a new one. */
  id?: string;
  variant?: SketchToastVariant;
  /** A supporting line under the message. */
  description?: ReactNode;
  /** Milliseconds before it dismisses itself. `Infinity` or 0 keeps it until dismissed. Default: the toaster's `duration`. */
  duration?: number;
  /** A button on the toast. Pressing it runs `onClick` and dismisses the toast. */
  action?: SketchToastAction;
  /** Called when the toast goes away, however it went. */
  onDismiss?: () => void;
}

interface ToastEntry extends SketchToastOptions {
  id: string;
  message: ReactNode;
}

// A module-level store, so `toast()` works from anywhere, with no provider and no React.
let entries: ToastEntry[] = [];
const listeners = new Set<() => void>();
let counter = 0;
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const getSnapshot = () => entries;
const EMPTY: ToastEntry[] = [];
const getServerSnapshot = () => EMPTY;

function add(message: ReactNode, options: SketchToastOptions = {}, variant?: SketchToastVariant): string {
  const id = options.id ?? `toast-${++counter}`;
  const entry: ToastEntry = { ...options, variant: variant ?? options.variant, id, message };
  // Newest first; a reused id replaces in place.
  entries = entries.some((e) => e.id === id) ? entries.map((e) => (e.id === id ? entry : e)) : [entry, ...entries];
  emit();
  return id;
}

function dismiss(id?: string) {
  const going = id === undefined ? entries : entries.filter((e) => e.id === id);
  if (going.length === 0) return;
  entries = id === undefined ? [] : entries.filter((e) => e.id !== id);
  emit();
  going.forEach((e) => e.onDismiss?.());
}

/** Show a toast; returns its id. Needs a mounted `SketchToaster`. */
export const toast = Object.assign(
  (message: ReactNode, options?: SketchToastOptions) => add(message, options),
  {
    success: (message: ReactNode, options?: SketchToastOptions) => add(message, options, "success"),
    error: (message: ReactNode, options?: SketchToastOptions) => add(message, options, "error"),
    info: (message: ReactNode, options?: SketchToastOptions) => add(message, options, "info"),
    warning: (message: ReactNode, options?: SketchToastOptions) => add(message, options, "warning"),
    /** Dismiss one toast by id, or all of them with no argument. */
    dismiss,
  },
);

const VARIANT_ICON: Partial<Record<SketchToastVariant, IconName>> = {
  success: "check-circle",
  // As in SketchAlert: circle (info), triangle (warning), octagon (error, a stop sign).
  error: "alert-octagon",
  info: "info",
  warning: "warning",
};

function ToastView({ entry, duration }: { entry: ToastEntry; duration: number }) {
  const total = entry.duration ?? duration;
  const timed = Number.isFinite(total) && total > 0;
  const remaining = useRef(total);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const id = entry.id;

  const stop = useCallback(() => {
    if (timer.current === null) return;
    clearTimeout(timer.current);
    timer.current = null;
    remaining.current -= Date.now() - startedAt.current;
  }, []);
  const start = useCallback(() => {
    if (!timed || timer.current !== null || hovered.current || focused.current) return;
    startedAt.current = Date.now();
    timer.current = setTimeout(() => dismiss(id), Math.max(0, remaining.current));
  }, [timed, id]);

  // A replaced toast (same id, new options) starts its clock again.
  useEffect(() => {
    remaining.current = total;
    start();
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = null;
    };
  }, [entry, total, start]);

  const icon = entry.variant ? VARIANT_ICON[entry.variant] : undefined;

  return (
    <div
      role="status"
      data-variant={entry.variant ?? "default"}
      data-state="open"
      onMouseEnter={() => {
        hovered.current = true;
        stop();
      }}
      onMouseLeave={() => {
        hovered.current = false;
        start();
      }}
      onFocus={() => {
        focused.current = true;
        stop();
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        focused.current = false;
        start();
      }}
      style={{ pointerEvents: "auto" }}
    >
      <SketchCard
        surface
        block
        style={{ padding: `${space[3]} calc(${space[10]} + ${space[3]}) ${space[3]} ${space[4]}`, fontFamily: "inherit", fontSize: typography.size.md }}
      >
        <div style={{ display: "flex", gap: space[3], alignItems: "flex-start" }}>
          {icon && <SketchIcon name={icon} size={20} style={{ flexShrink: 0, marginTop: space[0.5] }} aria-label={entry.variant} />}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: entry.description ? 700 : 400, color: colors.fg }}>{entry.message}</div>
            {entry.description && <div style={{ color: colors.muted, marginTop: space[0.5] }}>{entry.description}</div>}
            {entry.action && (
              <div style={{ marginTop: space[2] }}>
                <SketchButton
                  size="sm"
                  onClick={() => {
                    entry.action!.onClick();
                    dismiss(id);
                  }}
                >
                  {entry.action.label}
                </SketchButton>
              </div>
            )}
          </div>
        </div>
        {/* Level with the first line of the message. */}
        <div style={{ position: "absolute", top: space[2], right: space[1.5] }}>
          <SketchButton
            variant="tertiary"
            size="sm"
            onClick={() => dismiss(id)}
            aria-label="Dismiss"
            style={{ display: "flex", alignItems: "center", padding: space[1.5] }}
          >
            <SketchIcon name="close" size={20} />
          </SketchButton>
        </div>
      </SketchCard>
    </div>
  );
}

export type SketchToasterPosition = "top-right" | "top-center" | "top-left" | "bottom-right" | "bottom-center" | "bottom-left";

export interface SketchToasterProps extends ComponentPropsWithoutRef<"section"> {
  /** Where the stack sits. Default "bottom-right". */
  position?: SketchToasterPosition;
  /** Default milliseconds before a toast dismisses itself. Default 4000. */
  duration?: number;
  /** Most toasts shown at once; older ones wait their turn. Default 5. */
  max?: number;
}

/** Mount once near the root; it shows what `toast()` queues. */
/* @__PURE__ */
export const SketchToaster = forwardRef<HTMLElement, SketchToasterProps>(function SketchToaster(
  { position = "bottom-right", duration = 4000, max = 5, style, ...rest },
  ref,
) {
  const all = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const shown = all.slice(0, max);
  const [vertical, horizontal] = position.split("-") as ["top" | "bottom", "left" | "center" | "right"];

  return (
    <section
      ref={ref}
      aria-label="Notifications"
      data-position={position}
      {...rest}
      style={{
        position: "fixed",
        zIndex: 9999,
        [vertical]: space[4],
        ...(horizontal === "center" ? { left: "50%", transform: "translateX(-50%)" } : { [horizontal]: space[4] }),
        display: "flex",
        // Newest sits nearest the screen edge.
        flexDirection: vertical === "bottom" ? "column-reverse" : "column",
        gap: space[2],
        width: 360,
        maxWidth: `calc(100vw - ${space[8]})`,
        pointerEvents: "none",
        ...style,
      }}
    >
      {shown.map((entry) => (
        <ToastView key={entry.id} entry={entry} duration={duration} />
      ))}
    </section>
  );
});
