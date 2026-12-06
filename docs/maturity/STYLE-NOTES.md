# Style notes

Per-component look notes, collected from the owner's reviews (Monolog think-alouds, chat) and the
orchestrator's own checks. Styling is iterative and never blocks a release (owner, 2026-12-06).

**Scope:** *local* changes one component; *system* changes a token or the drawn line everywhere and
needs the owner's OK first. **Status:** open, proposed, done.

| Component | Note | Source | Scope | Status |
|---|---|---|---|---|
| SketchModal, SketchAlertDialog (any `SketchCard surface`) | The card's flat CSS background runs to the box edge while the drawn outline sits 2px inside it, so a straight-edged grey strip shows past the wobbly line on the right and bottom. Fill should come from the drawing (or stop inside the line). | orchestrator, 2026-12-06 | local (SketchCard) | open |
| SketchStackedBarChart | Bars read short for their values. | orchestrator, 2026-12-06 | local | open |
