import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchFileUpload } from "./SketchFileUpload";
import { SketchFormField } from "./SketchFormField";

const file = (name: string, type = "text/plain", bytes = 10) =>
  new File(["x".repeat(bytes)], name, { type, lastModified: 1 });
const picker = (c: HTMLElement) => c.querySelector<HTMLInputElement>('input[type="file"]')!;
const zone = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-dropzone]")!;
const listed = () =>
  screen.queryByRole("list") ? within(screen.getByRole("list")).getAllByRole("listitem").map((li) => li.firstChild!.textContent) : [];
// applyAccept off: the component's own filtering is what is under test.
const user = () => userEvent.setup({ applyAccept: false });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("SketchFileUpload", () => {
  it("forwards its ref and native props to the button; accept, multiple and name go on the input", () => {
    const ref = createRef<HTMLButtonElement>();
    const { container } = render(
      <SketchFileUpload ref={ref} data-testid="b" className="mine" accept=".pdf" multiple name="docs" required />,
    );
    expect(ref.current).toBe(screen.getByRole("button", { name: "Choose files" }));
    expect(ref.current).toBe(screen.getByTestId("b"));
    expect(ref.current?.type).toBe("button");
    expect(picker(container).accept).toBe(".pdf");
    expect(picker(container).multiple).toBe(true);
    expect(picker(container).name).toBe("docs");
    expect(picker(container).required).toBe(true);
    expect(picker(container).tabIndex).toBe(-1);
    expect((container.firstChild as HTMLElement).className).toBe("mine");
  });

  it("opens the picker from the keyboard and from a click on the area, once each", async () => {
    const { container } = render(<SketchFileUpload />);
    const click = vi.spyOn(picker(container), "click");
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(click).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    expect(click).toHaveBeenCalledTimes(2);
    await userEvent.click(zone(container));
    expect(click).toHaveBeenCalledTimes(3);
  });

  it("adds picked files, uncontrolled, and removes them keeping focus nearby", async () => {
    const onFilesChange = vi.fn();
    const { container } = render(<SketchFileUpload multiple onFilesChange={onFilesChange} />);
    await user().upload(picker(container), [file("a.txt"), file("b.txt", "text/plain", 2048)]);
    expect(listed()).toEqual(["a.txt", "b.txt"]);
    expect(screen.getByText("2 KB")).toBeTruthy();
    await user().upload(picker(container), file("c.txt"));
    expect(listed()).toEqual(["a.txt", "b.txt", "c.txt"]);
    await userEvent.click(screen.getByRole("button", { name: "Remove b.txt" }));
    expect(listed()).toEqual(["a.txt", "c.txt"]);
    expect(onFilesChange.mock.lastCall![0].map((f: File) => f.name)).toEqual(["a.txt", "c.txt"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove c.txt" }));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Enter}");
    expect(listed()).toEqual([]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Choose files" }));
  });

  it("replaces the file when not multiple", async () => {
    const { container } = render(<SketchFileUpload />);
    await user().upload(picker(container), file("a.txt"));
    await user().upload(picker(container), file("b.txt"));
    expect(listed()).toEqual(["b.txt"]);
  });

  it("takes dropped files and shows the dragging state", () => {
    const { container } = render(<SketchFileUpload multiple />);
    const root = container.firstChild as HTMLElement;
    fireEvent.dragEnter(zone(container), { dataTransfer: { files: [] } });
    expect(root.dataset.state).toBe("dragging");
    fireEvent.drop(zone(container), { dataTransfer: { files: [file("d.txt")] } });
    expect(root.dataset.state).toBe("idle");
    expect(listed()).toEqual(["d.txt"]);
  });

  it("turns away the wrong type, a file too big and a second file, and says so", () => {
    const onFilesRejected = vi.fn();
    const { container } = render(<SketchFileUpload accept="image/*,.pdf" maxSize={100} onFilesRejected={onFilesRejected} />);
    fireEvent.drop(zone(container), {
      dataTransfer: {
        files: [file("a.txt"), file("big.pdf", "application/pdf", 200), file("ok.png", "image/png"), file("two.pdf", "application/pdf")],
      },
    });
    expect(listed()).toEqual(["ok.png"]);
    expect(onFilesRejected.mock.lastCall![0].map((r: { reason: string }) => r.reason)).toEqual(["type", "size", "count"]);
    const alert = screen.getByRole("alert").textContent;
    expect(alert).toContain("a.txt is not an accepted type");
    expect(alert).toContain("big.pdf is over 100 B");
  });

  it("renders from the prop when controlled", async () => {
    const onFilesChange = vi.fn();
    const { container, rerender } = render(<SketchFileUpload files={[]} onFilesChange={onFilesChange} />);
    await user().upload(picker(container), file("a.txt"));
    expect(onFilesChange).toHaveBeenCalledTimes(1);
    expect(listed()).toEqual([]);
    rerender(<SketchFileUpload files={[file("server.txt")]} onFilesChange={onFilesChange} />);
    expect(listed()).toEqual(["server.txt"]);
  });

  it("keeps the native input holding exactly the listed files, for form submission", async () => {
    // jsdom has no DataTransfer; this stands in for the browser's and records what is written.
    const written: string[][] = [];
    vi.stubGlobal(
      "DataTransfer",
      class {
        list: File[] = [];
        items = { add: (f: File) => this.list.push(f) };
        get files() {
          return this.list;
        }
      },
    );
    // jsdom only takes a real FileList, which a test cannot build, so the setter is watched.
    vi.spyOn(HTMLInputElement.prototype, "files", "set").mockImplementation((files) => {
      written.push(Array.from(files as unknown as File[], (f) => f.name));
    });
    const { container } = render(<SketchFileUpload multiple name="docs" accept=".txt" />);
    fireEvent.drop(zone(container), { dataTransfer: { files: [file("a.txt"), file("no.png", "image/png"), file("b.txt")] } });
    expect(written[written.length - 1]).toEqual(["a.txt", "b.txt"]);
    await userEvent.click(screen.getByRole("button", { name: "Remove a.txt" }));
    expect(written[written.length - 1]).toEqual(["b.txt"]);
  });

  it("returns to its default files on form reset", async () => {
    render(
      <form>
        <SketchFileUpload defaultFiles={[file("start.txt")]} multiple />
        <button type="reset">Reset</button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove start.txt" }));
    expect(listed()).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(listed()).toEqual(["start.txt"]);
  });

  it("does nothing when disabled", () => {
    const { container } = render(<SketchFileUpload disabled defaultFiles={[file("a.txt")]} />);
    const click = vi.spyOn(picker(container), "click");
    fireEvent.click(zone(container));
    fireEvent.drop(zone(container), { dataTransfer: { files: [file("b.txt")] } });
    expect(click).not.toHaveBeenCalled();
    expect(listed()).toEqual(["a.txt"]);
    expect((screen.getByRole("button", { name: "Remove a.txt" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("is named by SketchFormField's label with its own text, and takes invalid", () => {
    render(
      <SketchFormField label="Receipt" error="Add one">
        <SketchFileUpload />
      </SketchFormField>,
    );
    const button = screen.getByRole("button", { name: "Receipt Choose file" });
    expect(button.getAttribute("aria-invalid")).toBe("true");
    expect(button.hasAttribute("data-invalid")).toBe(true);
    expect(button.getAttribute("aria-describedby")!.split(" ")).toHaveLength(2);
  });
});
