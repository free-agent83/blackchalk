import { act, render } from "@testing-library/react";
import { useState } from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { useSketchBox } from "./useSketchBox";

// jsdom lays nothing out: give every element a size so the hook draws.
const size = { offsetWidth: 40, offsetHeight: 20 };
const saved: Record<string, PropertyDescriptor | undefined> = {};
beforeAll(() => {
  for (const [k, v] of Object.entries(size)) {
    saved[k] = Object.getOwnPropertyDescriptor(HTMLElement.prototype, k);
    Object.defineProperty(HTMLElement.prototype, k, { configurable: true, get: () => v });
  }
});
afterAll(() => {
  for (const k of Object.keys(size)) if (saved[k]) Object.defineProperty(HTMLElement.prototype, k, saved[k]!);
});

let toggle: () => void = () => {};
function Mark() {
  const [on, setOn] = useState(true);
  toggle = () => setOn((v) => !v);
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>((rc, { w, h }) => rc.line(0, 0, w, h), []);
  return on ? (
    <span ref={boxRef} data-testid="mark">
      <svg {...svgProps} />
    </span>
  ) : null;
}

describe("useSketchBox", () => {
  it("draws again when its svg unmounts and comes back at the same size", () => {
    const { getByTestId } = render(<Mark />);
    expect(getByTestId("mark").querySelector("svg")!.childElementCount).toBeGreaterThan(0);
    act(() => toggle());
    act(() => toggle());
    // A checkbox's tick used to come back empty: checked, but drawn blank.
    expect(getByTestId("mark").querySelector("svg")!.childElementCount).toBeGreaterThan(0);
  });
});
