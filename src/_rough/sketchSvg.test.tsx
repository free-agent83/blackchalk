import { describe, expect, it } from "vitest";
import { sketchSvg } from "./sketchSvg";

/** The x coordinates of each stroke (an `M … C …` run) in a drawn shape. */
function strokes(node: SVGGElement): number[][] {
  const out: number[][] = [];
  for (const p of node.querySelectorAll("path")) {
    for (const seg of (p.getAttribute("d") ?? "").split("M").filter(Boolean)) {
      const nums = seg.match(/-?\d+(\.\d+)?(e-?\d+)?/g)?.map(Number) ?? [];
      out.push(nums.filter((_, i) => i % 2 === 0));
    }
  }
  return out;
}

describe("sketchSvg", () => {
  it("keeps the sides of a very tall box near its edges", () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    document.body.appendChild(svg);
    // A page-long column: rough.js's own bow would swing its sides far inside the box.
    const node = sketchSvg(svg, 42).rectangle(0, 0, 400, 30000, { stroke: "black" });
    const sides = strokes(node).filter((xs) => Math.abs(xs[0] - xs[xs.length - 1]) < 20);
    expect(sides.length).toBeGreaterThan(0);
    for (const xs of sides) {
      const edge = xs[0] < 200 ? 0 : 400;
      for (const x of xs) expect(Math.abs(x - edge)).toBeLessThan(20);
    }
    svg.remove();
  });
});
