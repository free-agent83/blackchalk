import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchTextarea } from "./SketchTextarea";

describe("SketchTextarea", () => {
  it("forwards its ref to the native textarea", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<SketchTextarea ref={ref} aria-label="Notes" />);
    expect(ref.current?.tagName).toBe("TEXTAREA");
  });

  it("passes native props through", () => {
    render(<SketchTextarea aria-label="Notes" id="n" name="notes" rows={7} maxLength={50} data-testid="t" />);
    const t = screen.getByTestId("t") as HTMLTextAreaElement;
    expect(t.id).toBe("n");
    expect(t.name).toBe("notes");
    expect(t.rows).toBe(7);
    expect(t.maxLength).toBe(50);
  });

  it("is uncontrolled with defaultValue", async () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(<SketchTextarea aria-label="N" defaultValue="Hi" onChange={onChange} onValueChange={onValueChange} />);
    const t = screen.getByLabelText("N") as HTMLTextAreaElement;
    await userEvent.type(t, "!");
    expect(t.value).toBe("Hi!");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenLastCalledWith("Hi!");
  });

  it("renders from the prop when controlled", async () => {
    const Demo = () => {
      const [v, setV] = useState("");
      return <SketchTextarea aria-label="C" value={v} onValueChange={(x) => setV(x.toUpperCase())} />;
    };
    render(<Demo />);
    const t = screen.getByLabelText("C") as HTMLTextAreaElement;
    await userEvent.type(t, "ab");
    expect(t.value).toBe("AB");
  });

  it("works with register()-style wiring", async () => {
    const store: Record<string, string> = {};
    let el: HTMLTextAreaElement | null = null;
    const onBlur = vi.fn();
    const registered = {
      name: "bio",
      ref: (n: HTMLTextAreaElement | null) => {
        el = n;
      },
      onChange: (e: { target: { name: string; value: string } }) => {
        store[e.target.name] = e.target.value;
      },
      onBlur,
    };
    render(<SketchTextarea aria-label="Bio" {...registered} />);
    expect(el).toBeInstanceOf(HTMLTextAreaElement);
    await userEvent.type(screen.getByLabelText("Bio"), "hello");
    expect(store.bio).toBe("hello");
    await userEvent.tab();
    expect(onBlur).toHaveBeenCalled();
  });

  it("shows invalid and size state", () => {
    render(<SketchTextarea aria-label="B" invalid size="sm" />);
    const t = screen.getByLabelText("B");
    expect(t.getAttribute("aria-invalid")).toBe("true");
    expect(t.hasAttribute("data-invalid")).toBe(true);
    expect(t.dataset.size).toBe("sm");
  });
});
