/**
 * Story chrome: the labels, frames and panels a story page uses to present the library, never
 * part of the library itself. The rule (AGENTS.md): only real components are hand-drawn; the
 * chrome around them is plain, set in Inter, with straight quiet lines, the way a gallery frames
 * an exhibit. So nothing here uses the hand font or a drawn line (the theme provider below only
 * sets variables), and nothing here is exported from the package.
 *
 * Colours still come from the theme's variables, so the chrome follows light and dark.
 */
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { SketchThemeProvider, darkTheme, defaultTheme } from "../theme";

/** Inter (loaded by .storybook/preview.tsx), then the system face. */
export const CHROME_FONT = '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

const text: CSSProperties = { fontFamily: CHROME_FONT, letterSpacing: 0, lineHeight: 1.4 };

/** A caption naming what is shown: "Small", "Light", "roughness 0.5". */
export function ChromeLabel({
  children,
  as: As = "div",
  style,
  ...rest
}: { children: ReactNode; as?: ElementType } & HTMLAttributes<HTMLElement>) {
  return (
    <As style={{ ...text, fontSize: 12, fontWeight: 500, color: "var(--sketch-muted)", margin: 0, ...style }} {...rest}>
      {children}
    </As>
  );
}

/** A section heading on a story page: "Light", "Dark", "Sizes". */
export function ChromeHeading({
  children,
  as: As = "h2",
  style,
  ...rest
}: { children: ReactNode; as?: ElementType } & HTMLAttributes<HTMLElement>) {
  return (
    <As
      style={{ ...text, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--sketch-muted)", margin: 0, ...style }}
      {...rest}
    >
      {children}
    </As>
  );
}

/** A plain frame that shows where a stage ends: a thin straight line in the theme's border colour. */
export function ChromeFrame({ children, style, ...rest }: { children?: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div style={{ border: "1px solid var(--sketch-border)", borderRadius: 6, padding: 20, ...style }} {...rest}>
      {children}
    </div>
  );
}

/**
 * A panel pinned to one theme (each half of a light/dark comparison), whatever the toolbar says:
 * the theme's paper, plain and straight-edged. The theme provider only sets variables; it draws
 * nothing.
 */
export function ChromePanel({
  dark,
  children,
  style,
  ...rest
}: { dark?: boolean; children?: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest}>
      <SketchThemeProvider theme={dark ? darkTheme : defaultTheme} style={{ borderRadius: 8, padding: 24, minHeight: "100%", ...style }}>
        {children}
      </SketchThemeProvider>
    </div>
  );
}
