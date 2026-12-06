import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchButton, SketchToggle, SketchProgress, SketchRating, SketchAvatar } from "..";

/**
 * Source composition for the docs site's social-share (OG) image. Hidden from the
 * sidebar (`!dev`); it exists to be screenshotted at 1200×630 by scripts/og-shot.mjs,
 * which writes the PNG into ../blackchalk-site/app/opengraph-image.png. Dark theme to
 * match the site. The wordmark + tagline are clean sans (chrome stays un-sketchy); the
 * exhibit below is real blackchalk components, so the rough.js hand-drawn look is
 * authentic rather than faked.
 */
const meta: Meta = { title: "_OG/Card", tags: ["!dev", "!autodocs"], parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

const CLEAN = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

function Wordmark() {
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        fontFamily: CLEAN,
        fontWeight: 800,
        letterSpacing: "-0.03em",
        // Sized so the centred wordmark fits inside a 630px square center-crop
        // (LinkedIn/Slack sometimes square-crop the OG image for small thumbnails).
        fontSize: 110,
        lineHeight: 1,
        color: "var(--sketch-fg)",
        paddingBottom: "0.3em",
      }}
    >
      blackchalk
      <svg
        aria-hidden="true"
        viewBox="0 0 122 10"
        preserveAspectRatio="none"
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, width: "100%", height: "0.38em", overflow: "visible", color: "currentColor" }}
      >
        <path d="M2 5.5 Q 24 2, 46 4.2 T 90 3.6 Q 106 3.2, 120 5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 7 Q 28 4.4, 52 6 T 96 5.2 Q 109 5, 119 6.6" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />
      </svg>
    </span>
  );
}

export const Card: Story = {
  render: () => (
    <div
      data-theme="dark"
      className="sketch-paper"
      style={{
        width: 1200,
        height: 630,
        boxSizing: "border-box",
        padding: 64,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 52,
        overflow: "hidden",
        textAlign: "center",
      }}
    >
      {/* Brand block — centered and dominant so it survives a small / square-cropped thumbnail. */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Wordmark />
        <div style={{ fontFamily: CLEAN, fontSize: 33, fontWeight: 500, color: "var(--sketch-muted)", letterSpacing: "-0.01em" }}>
          hand-drawn React UI components · blackchalk.design
        </div>
      </div>

      {/* Component strip — a supporting sample, one tidy centered row so it stays legible when scaled down. */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <SketchButton variant="primary">Primary action</SketchButton>
        <SketchButton variant="secondary">Secondary</SketchButton>
        <SketchToggle checked aria-label="Enabled" />
        <SketchProgress value={68} percentage width={190} />
        <SketchRating rating={4} readOnly />
        <div style={{ display: "flex", alignItems: "center" }}>
          {["AL", "BK", "CJ"].map((initials, idx) => (
            <div key={initials} style={{ marginLeft: idx ? -12 : 0 }}>
              <SketchAvatar initials={initials} size={48} />
            </div>
          ))}
          <div style={{ marginLeft: -12 }}>
            <SketchAvatar initials="+2" size={48} />
          </div>
        </div>
      </div>
    </div>
  ),
};
