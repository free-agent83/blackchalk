// Ambient declarations for wired-elements web components used in lib/sketch/.
// These are rendered client-side only (inside dynamic({ ssr: false })) so full
// prop types aren't needed — a permissive catch-all is sufficient.

import "react";

type WiredEl = React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "wired-button": WiredEl;
      "wired-card": WiredEl;
      "wired-divider": WiredEl;
      "wired-input": WiredEl;
      "wired-textarea": WiredEl;
      "wired-checkbox": WiredEl;
      "wired-toggle": WiredEl;
      "wired-slider": WiredEl;
      "wired-progress": WiredEl;
      "wired-item": WiredEl;
      "wired-listbox": WiredEl;
      "wired-combo": WiredEl;
      "wired-radio": WiredEl;
      "wired-radio-group": WiredEl;
      "wired-tabs": WiredEl;
      "wired-tab": WiredEl;
      "wired-dialog": WiredEl;
      "wired-spinner": WiredEl;
      "wired-search-input": WiredEl;
      "wired-select": WiredEl;
      "wired-link": WiredEl;
    }
  }
}
