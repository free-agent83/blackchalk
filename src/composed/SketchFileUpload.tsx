/**
 * Picking files: a drawn drop area with a button that opens the system's file picker, and the
 * chosen files listed underneath, each with a remove button. It only collects files; uploading
 * them is the app's job (or the form's: with `name`, a native form submits what is listed).
 *
 * `files`/`defaultFiles`/`onFilesChange` take a `File[]` (controlled when `files` is defined).
 * With `multiple`, each pick or drop adds to the list; without it, the new file replaces the old.
 * Files that `accept` or `maxSize` (bytes) rule out are not added: they are named in a message and
 * passed to `onFilesRejected`. The keyboard path is the button; dropping and clicking the area
 * are shortcuts. The ref, `id` and native props reach the button, so SketchFormField labels it;
 * `className` and `style` go on the root.
 * Not for typing a path or a URL (SketchInput).
 */
import { FieldError } from "./_FieldError";
import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type DragEvent,
  type ReactNode,
} from "react";
import { SketchButton } from "../primitives/SketchButton";
import { SketchIcon } from "../primitives/SketchIcon";
import { INVALID_DASH, INVALID_STROKE } from "../primitives/_TextFieldBox";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useFormReset } from "../_forms/useFormReset";
import { joinIds } from "../_forms/helpers";
import { useControllable } from "../_util/useControllable";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { colors, control, fills, roughness, space, strokes, type SketchControlSize } from "../tokens";

export type SketchFileUploadSize = SketchControlSize;

export interface SketchFileRejection {
  file: File;
  /** `type`: not in `accept`. `size`: over `maxSize`. `count`: a second file without `multiple`. */
  reason: "type" | "size" | "count";
}

export interface SketchFileUploadProps
  extends Omit<ComponentPropsWithoutRef<"button">, "value" | "defaultValue" | "onChange" | "type" | "children" | "name"> {
  /** The chosen files. Controlled when defined. */
  files?: File[];
  defaultFiles?: File[];
  /** Called with the whole list after files are added or removed. */
  onFilesChange?: (files: File[]) => void;
  /** Called with the files that were turned away. */
  onFilesRejected?: (rejections: SketchFileRejection[]) => void;
  /** As on a native file input: `".pdf,image/*"`. Applies to dropped files too. */
  accept?: string;
  /** Allow more than one file. */
  multiple?: boolean;
  /** The largest file allowed, in bytes. */
  maxSize?: number;
  /** The native name, so a form submits the files. */
  name?: string;
  required?: boolean;
  /** Default "md". Compact density steps every size down. */
  size?: SketchFileUploadSize;
  /** In error: a heavier dashed outline, `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** The button's text. Default "Choose file", or "Choose files" with `multiple`. */
  buttonLabel?: ReactNode;
  /** The line under the button. Default "or drag it here". */
  hint?: ReactNode;
}

const NONE: File[] = [];

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let n = bytes / 1024;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${Number(n.toFixed(1))} ${units[i]}`;
}

function accepts(file: File, accept?: string): boolean {
  const rules = accept?.split(",").map((r) => r.trim().toLowerCase()).filter(Boolean);
  if (!rules?.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((r) =>
    r.startsWith(".") ? name.endsWith(r) : r.endsWith("/*") ? type.startsWith(r.slice(0, -1)) : type === r,
  );
}

const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/** Makes the native input hold exactly the listed files, so a form submits them. */
function mirror(input: HTMLInputElement | null, files: File[]) {
  if (!input) return;
  if (typeof DataTransfer === "function") {
    const transfer = new DataTransfer();
    for (const file of files) transfer.items.add(file);
    input.files = transfer.files;
  } else if (!files.length) input.value = "";
}

const hiddenStyle: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  opacity: 0,
};

function RemoveButton({ label, disabled, onRemove }: { label: string; disabled?: boolean; onRemove: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onRemove}
      data-remove=""
      className="sketch-interactive sketch-kb-focus"
      style={{
        position: "relative",
        display: "inline-flex",
        flexShrink: 0,
        padding: space[1],
        border: "none",
        background: "none",
        color: colors.fg,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {!disabled && <SketchFocusHalo shape="circle" overhang={3} />}
      <SketchIcon name="close" size={16} />
    </button>
  );
}

/* @__PURE__ */
export const SketchFileUpload = forwardRef<HTMLButtonElement, SketchFileUploadProps>(function SketchFileUpload(
  {
    files: filesProp,
    defaultFiles,
    onFilesChange,
    onFilesRejected,
    accept,
    multiple = false,
    maxSize,
    name,
    form,
    required,
    size = "md",
    invalid,
    disabled,
    buttonLabel,
    hint = "or drag it here",
    id,
    "aria-labelledby": labelledby,
    "aria-describedby": describedby,
    "aria-invalid": ariaInvalid,
    className,
    style,
    ...rest
  },
  ref,
) {
  const [files, setFiles] = useControllable<File[]>(filesProp, defaultFiles ?? NONE, onFilesChange);
  const [rejections, setRejections] = useState<SketchFileRejection[]>([]);
  const [dragging, setDragging] = useState(false);
  const autoId = useId();
  const buttonId = id ?? `${autoId}-button`;
  const hintId = `${autoId}-hint`;
  const textId = `${autoId}-text`;
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const refocus = useRef<number | null>(null);
  const setRef = useMemo(() => mergeRefs<HTMLElement>(button as React.RefObject<HTMLElement>, ref as React.Ref<HTMLElement>), [ref]);

  const initial = useRef(defaultFiles ?? NONE);
  useFormReset(input, () => {
    setRejections([]);
    // The browser has just emptied the input; put the starting files back.
    if (filesProp === undefined) setFiles([...initial.current]);
  });

  useEffect(() => mirror(input.current, files), [files]);

  // After a removal, focus the file that took its place, or the button when none is left.
  useEffect(() => {
    if (refocus.current === null) return;
    const buttons = list.current?.querySelectorAll<HTMLElement>("[data-remove]");
    const next = buttons?.[Math.min(refocus.current, buttons.length - 1)];
    (next ?? button.current)?.focus();
    refocus.current = null;
  });

  const add = (incoming: File[]) => {
    if (disabled || !incoming.length) return;
    const turnedAway: SketchFileRejection[] = [];
    const allowed: File[] = [];
    for (const file of incoming) {
      if (!accepts(file, accept)) turnedAway.push({ file, reason: "type" });
      else if (maxSize !== undefined && file.size > maxSize) turnedAway.push({ file, reason: "size" });
      else if (!multiple && allowed.length) turnedAway.push({ file, reason: "count" });
      else allowed.push(file);
    }
    setRejections(turnedAway);
    if (turnedAway.length) onFilesRejected?.(turnedAway);
    const fresh = allowed.filter((file) => !files.some((f) => same(f, file)));
    if (fresh.length) setFiles(multiple ? [...files, ...fresh] : fresh);
  };

  const remove = (index: number) => {
    refocus.current = index;
    setRejections([]);
    setFiles(files.filter((_, i) => i !== index));
  };

  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      rc.rectangle(2, 2, w - 4, h - 4, {
        roughness: roughness.surface,
        fill: dragging ? fills.faint : fills.ghost,
        fillStyle: "solid",
        stroke: disabled ? colors.border : colors.fg,
        strokeWidth: invalid ? INVALID_STROKE : dragging ? strokes.interactive : strokes.surface,
        ...(invalid ? { strokeLineDash: INVALID_DASH } : {}),
      }),
    [dragging, invalid, disabled],
  );

  const over = (e: DragEvent) => {
    // Always handled, so a stray drop never makes the browser open the file.
    e.preventDefault();
    if (!disabled) setDragging(true);
  };

  const why = ({ reason }: SketchFileRejection) =>
    reason === "type" ? "is not an accepted type" : reason === "size" ? `is over ${formatSize(maxSize ?? 0)}` : "was left out: one file only";

  const text = control[size].text;

  return (
    <div
      data-size={size}
      data-state={dragging ? "dragging" : "idle"}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={className}
      style={{ position: "relative", display: "flex", flexDirection: "column", gap: space[2], width: "100%", fontFamily: "inherit", ...style }}
    >
      <div
        ref={boxRef}
        data-dropzone=""
        onClick={(e) => {
          if (!disabled && !e.defaultPrevented) input.current?.click();
        }}
        onDragEnter={over}
        onDragOver={over}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          add(Array.from(e.dataTransfer.files));
        }}
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: space[2],
          padding: `${space[6]} ${space[4]}`,
          textAlign: "center",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <svg {...svgProps} />
        <SketchButton
          {...rest}
          ref={setRef}
          id={buttonId}
          size={size}
          disabled={disabled}
          // Named by the field's label and its own text: "Attachments, Choose files".
          aria-labelledby={labelledby ? `${labelledby} ${textId}` : undefined}
          aria-describedby={joinIds(describedby, hintId)}
          aria-invalid={invalid || ariaInvalid || undefined}
          data-invalid={invalid ? "" : undefined}
          startIcon={<SketchIcon name="plus" size={16} />}
        >
          <span id={textId}>{buttonLabel ?? (multiple ? "Choose files" : "Choose file")}</span>
        </SketchButton>
        <span id={hintId} style={{ position: "relative", fontSize: text, color: colors.muted }}>
          {hint}
        </span>
      </div>

      <input
        ref={input}
        type="file"
        tabIndex={-1}
        aria-hidden="true"
        accept={accept}
        multiple={multiple}
        name={name}
        form={form}
        // A controlled or seeded list may not be mirrored into the input yet.
        required={required && files.length === 0}
        disabled={disabled}
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          add(picked);
          // Drop anything turned away; the effect above writes the new list.
          mirror(e.target, files);
        }}
        style={hiddenStyle}
      />

      <div role="alert">
        {rejections.map((r, i) => (
          <FieldError key={i} style={{ fontSize: text }}>
            {r.file.name} {why(r)}
          </FieldError>
        ))}
      </div>

      {files.length > 0 && (
        <ul ref={list} aria-label="Chosen files" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: space[1] }}>
          {files.map((file, i) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}-${i}`}
              // A disabled upload's list is as quiet as its drop zone, remove buttons included.
              style={{ display: "flex", alignItems: "center", gap: space[2], fontSize: text, color: colors.fg, opacity: disabled ? 0.5 : 1 }}
            >
              <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</span>
              <span style={{ color: colors.muted, whiteSpace: "nowrap" }}>{formatSize(file.size)}</span>
              <RemoveButton label={`Remove ${file.name}`} disabled={disabled} onRemove={() => remove(i)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
