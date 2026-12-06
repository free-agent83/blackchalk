/**
 * Wires a labelled field's control to its label, description and error by `id`
 * (`SketchFormField`, `SketchFormRow`). The control gets `id`, `invalid`, `required` and
 * `aria-describedby` merged into what it already has; anything that is not a React element is left alone.
 */
import { cloneElement, isValidElement, useId, type ReactNode } from "react";
import { joinIds } from "./helpers";

export function useFieldIds() {
  const base = useId();
  return { controlId: `${base}-control`, labelId: `${base}-label`, descriptionId: `${base}-description`, errorId: `${base}-error` };
}

export function wireControl(
  children: ReactNode,
  o: { controlId: string; labelId: string; descriptionId?: string; errorId?: string; invalid: boolean; required?: boolean },
): { node: ReactNode; controlId: string } {
  if (!isValidElement(children)) return { node: children, controlId: o.controlId };
  const props = children.props as Record<string, unknown>;
  const controlId = (props.id as string | undefined) ?? o.controlId;
  const named = props["aria-label"] || props["aria-labelledby"];
  return {
    controlId,
    node: cloneElement(children as React.ReactElement<Record<string, unknown>>, {
      id: controlId,
      invalid: props.invalid ?? (o.invalid || undefined),
      required: props.required ?? (o.required || undefined),
      "aria-describedby": joinIds(props["aria-describedby"] as string | undefined, o.descriptionId, o.errorId),
      ...(named ? {} : { "aria-labelledby": o.labelId }),
    }),
  };
}
