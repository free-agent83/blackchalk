import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchSpinViewer } from "./SketchSpinViewer";

/**
 * Demo frames: a turntable arrow drawn at `i/count` of a full turn, as an SVG data
 * URI. Behaviour (scrub → rotate) is the target, not photoreal product imagery — a
 * rotating placeholder sequence is a valid demo (see the brief). Mid-grey so it reads
 * on both light and dark paper.
 */
const FRAME_COUNT = 24;
const turntableFrame = (i: number): string => {
  const angle = (i / FRAME_COUNT) * 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <g transform="rotate(${angle} 200 150)">
      <line x1="200" y1="150" x2="200" y2="44" stroke="#808080" stroke-width="7" stroke-linecap="round"/>
      <circle cx="200" cy="44" r="15" fill="#808080"/>
      <ellipse cx="200" cy="150" rx="120" ry="46" fill="none" stroke="#808080" stroke-width="3" opacity="0.5"/>
    </g>
    <circle cx="200" cy="150" r="9" fill="#808080"/>
    <text x="200" y="288" text-anchor="middle" font-size="18" fill="#808080" font-family="sans-serif">${Math.round(angle)}&#176;</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const FRAMES = Array.from({ length: FRAME_COUNT }, (_, i) => turntableFrame(i));

const meta: Meta<typeof SketchSpinViewer> = {
  title: "Ecommerce/SketchSpinViewer",
  component: SketchSpinViewer,
};
export default meta;

type Story = StoryObj<typeof SketchSpinViewer>;

/** Drag horizontally, or focus and use ←/→ (±1 frame), Home/End (ends), to spin. */
export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <SketchSpinViewer frames={FRAMES} width={400} height={300} aria-label="Turntable, 360 degree view" />
    </div>
  ),
};

/** Derived URLs via `frameCount` + `srcFor` instead of an explicit array. */
export const FromFrameCount: Story = {
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <SketchSpinViewer
        frameCount={FRAME_COUNT}
        srcFor={turntableFrame}
        width={400}
        height={300}
        aria-label="Turntable via frameCount"
      />
    </div>
  ),
};

/** Auto-spins on mount (respects reduced-motion); the first interaction takes over. */
export const AutoPlay: Story = {
  render: () => (
    <div style={{ maxWidth: 400 }}>
      <SketchSpinViewer frames={FRAMES} width={400} height={300} autoPlay aria-label="Auto-spinning turntable" />
    </div>
  ),
};

/** Fluid width — fills its container. */
export const Fluid: Story = {
  render: () => (
    <div style={{ width: "100%", maxWidth: 640 }}>
      <SketchSpinViewer frames={FRAMES} width="100%" height={340} aria-label="Fluid-width turntable" />
    </div>
  ),
};
