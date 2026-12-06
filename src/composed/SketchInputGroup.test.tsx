import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchInputGroup, SketchInputGroupAddon, SketchInputGroupButton } from "./SketchInputGroup";
import { SketchFormField } from "./SketchFormField";
import { SketchInput } from "../primitives/SketchInput";

describe("SketchInputGroup", () => {
  it("draws one box: the input inside brings none of its own", () => {
    render(
      <SketchInputGroup data-testid="g" className="mine">
        <SketchInputGroupAddon>$</SketchInputGroupAddon>
        <SketchInput aria-label="Price" className="in" />
      </SketchInputGroup>,
    );
    const group = screen.getByTestId("g");
    const input = screen.getByRole("textbox", { name: "Price" });
    expect(input.parentElement).toBe(group);
    expect(input.className).toBe("in");
    expect(group.className).toContain("mine");
  });

  it("forwards refs to the box, the addon, the button and the input", () => {
    const box = createRef<HTMLDivElement>();
    const addon = createRef<HTMLSpanElement>();
    const button = createRef<HTMLButtonElement>();
    const input = createRef<HTMLInputElement>();
    render(
      <SketchInputGroup ref={box}>
        <SketchInputGroupAddon ref={addon}>@</SketchInputGroupAddon>
        <SketchInput ref={input} aria-label="Handle" />
        <SketchInputGroupButton ref={button}>Check</SketchInputGroupButton>
      </SketchInputGroup>,
    );
    expect(box.current?.tagName).toBe("DIV");
    expect(addon.current?.textContent).toBe("@");
    expect(button.current?.type).toBe("button");
    expect(input.current?.tagName).toBe("INPUT");
  });

  it("passes size, invalid and disabled to the input and the buttons", () => {
    render(
      <SketchInputGroup size="lg" invalid disabled>
        <SketchInput aria-label="Key" />
        <SketchInputGroupButton>Copy</SketchInputGroupButton>
      </SketchInputGroup>,
    );
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.dataset.size).toBe("lg");
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
  });

  it("is wired through SketchFormField: label, description, error and required reach the input", async () => {
    render(
      <SketchFormField label="Website" description="Public." error="Bad address" required>
        <SketchInputGroup>
          <SketchInputGroupAddon>https://</SketchInputGroupAddon>
          <SketchInput />
        </SketchInputGroup>
      </SketchFormField>,
    );
    const input = screen.getByRole("textbox", { name: "Website" }) as HTMLInputElement;
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-describedby")!.split(" ")).toHaveLength(2);
    await userEvent.click(screen.getByText("Website"));
    expect(document.activeElement).toBe(input);
  });

  it("keeps the input's controlled and uncontrolled behaviour, and submits with a form", async () => {
    const onSubmit = vi.fn();
    const Demo = () => {
      const [v, setV] = useState("a");
      return (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <SketchInputGroup>
            <SketchInput aria-label="C" name="c" value={v} onValueChange={(x) => setV(x.toUpperCase())} />
          </SketchInputGroup>
          <SketchInputGroup>
            <SketchInput aria-label="U" name="u" defaultValue="x" />
            <SketchInputGroupButton type="submit">Go</SketchInputGroupButton>
          </SketchInputGroup>
        </form>
      );
    };
    render(<Demo />);
    await userEvent.type(screen.getByLabelText("C"), "b");
    await userEvent.type(screen.getByLabelText("U"), "y");
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onSubmit).toHaveBeenCalledWith({ c: "AB", u: "xy" });
  });

  it("buttons are reached by Tab, act on Enter and do not submit by default", async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <SketchInputGroup>
          <SketchInput aria-label="Key" />
          <SketchInputGroupButton onClick={onClick}>Copy</SketchInputGroupButton>
        </SketchInputGroup>
      </form>,
    );
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button"));
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.blur(screen.getByRole("button"));
  });
});
