// Vite's `?inline` query returns a stylesheet's text as a string default export.
// Used by the shadow-root harness to adopt sketch.host.css into a constructable sheet.
declare module "*.css?inline" {
  const css: string;
  export default css;
}
