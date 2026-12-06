import { describe, expect, it } from "vitest";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { SketchAvatar, SketchAvatarGroup } from "./SketchAvatar";

describe("SketchAvatar", () => {
  it("shows initials, upper-cased and capped at two, and is a named image", () => {
    render(<SketchAvatar initials="abc" data-testid="a" />);
    const a = screen.getByTestId("a");
    expect(a.textContent).toBe("AB");
    expect(a.getAttribute("role")).toBe("img");
    expect(a.getAttribute("aria-label")).toBe("AB");
  });

  it("derives initials from a name and uses it as the accessible name", () => {
    render(<SketchAvatar name="Ada Lovelace" />);
    expect(screen.getByRole("img", { name: "Ada Lovelace" }).textContent).toBe("AL");
  });

  it("shows the image, then falls back to initials when it fails to load", () => {
    const { container } = render(<SketchAvatar src="/nope.png" name="Grace Hopper" />);
    const img = container.querySelector("img")!;
    expect(img.getAttribute("src")).toBe("/nope.png");
    expect(screen.getByRole("img", { name: "Grace Hopper" }).dataset.state).toBe("image");
    fireEvent.error(img);
    expect(container.querySelector("img")).toBeNull();
    const a = screen.getByRole("img", { name: "Grace Hopper" });
    expect(a.dataset.state).toBe("fallback");
    expect(a.textContent).toBe("GH");
  });

  it("takes a size name or a pixel number, forwards its ref and passes props", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<SketchAvatar ref={ref} initials="x" size="lg" id="av" />);
    expect(ref.current?.id).toBe("av");
    expect(ref.current?.style.width).toBe("56px");
    render(<SketchAvatar initials="y" size={24} data-testid="s" />);
    expect(screen.getByTestId("s").style.width).toBe("24px");
  });
});

describe("SketchAvatarGroup", () => {
  it("folds avatars past max into a +N avatar and sizes them all", () => {
    render(
      <SketchAvatarGroup max={2} size="sm" aria-label="Team">
        <SketchAvatar name="Ann Lee" />
        <SketchAvatar name="Bo Chan" />
        <SketchAvatar name="Cy Dunn" />
        <SketchAvatar name="Di Eng" />
      </SketchAvatarGroup>,
    );
    expect(screen.getByRole("group", { name: "Team" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Ann Lee" }).style.width).toBe("28px");
    expect(screen.queryByRole("img", { name: "Cy Dunn" })).toBeNull();
    const more = screen.getByRole("img", { name: "2 more" });
    expect(more.textContent).toBe("+2");
  });

  it("shows no +N when everything fits", () => {
    render(
      <SketchAvatarGroup max={5}>
        <SketchAvatar initials="a" />
        <SketchAvatar initials="b" />
      </SketchAvatarGroup>,
    );
    expect(screen.getAllByRole("img")).toHaveLength(2);
  });
});
