/**
 * Puts an uncontrolled custom control back to its default when its form is reset, as a native
 * field would. `ref` is any element inside the form (or an input tied to it by `form=`). Internal.
 */
import { useEffect, useRef, type RefObject } from "react";

export function useFormReset(ref: RefObject<HTMLElement | null>, reset: () => void) {
  const latest = useRef(reset);
  latest.current = reset;
  useEffect(() => {
    const el = ref.current;
    const form = (el as HTMLInputElement | null)?.form ?? el?.closest("form");
    if (!form) return;
    const handle = (e: Event) => {
      if (!e.defaultPrevented) latest.current();
    };
    form.addEventListener("reset", handle);
    return () => form.removeEventListener("reset", handle);
  }, [ref]);
}
