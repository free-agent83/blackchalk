# Blackchalk audit — interactivity (dummy components)

**The systemic bug:** interactive components were *controlled-only* — they froze
when given a `value`/`checked`/`selected`/`activeIndex` **without** an `onChange`,
which is exactly how a generated/static sketch sets them. They looked interactive
but did nothing (the canonical symptom: "the slider doesn't slide").

**The fix (one uniform rule):** a control is **controlled only when BOTH the value
and `onChange` are supplied**. Otherwise it manages its own internal state, seeded
from the value prop, and stays live. Pattern:

```ts
const [internal, setInternal] = useState(valueProp ?? default);
const isControlled = valueProp !== undefined && onChange !== undefined;
const current = isControlled ? valueProp! : internal;
useEffect(() => { if (isControlled) setInternal(valueProp!); }, [valueProp, isControlled]);
const set = (next) => { if (!isControlled) setInternal(next); onChange?.(next); };
```
(For always-defaulted props like Toggle's `checked`, gate on `onChange !== undefined`.)

## Fixed
- **Primitives:** Slider, Checkbox, Toggle, Input, SearchInput, Textarea.
- **Composed:** Tabs, Pagination (now optional `currentPage`/`onPageChange`),
  RadioGroup, TabBar, Combobox, DatePicker, IconRadioGroup, RangeInput.
- **Ecommerce:** Rating — was display-only, now **clickable to rate** (internal
  state + optional `onChange`, `readOnly` opt-out); SearchBar/SortSelect inherit
  via SearchInput/Select.

## Already correct (no change)
- Select, Dropdown, Accordion, ThemeToggle, FilterBar — already had internal state.
- Modal, Dialog, Drawer — controlled `open` by design (a trigger opens them).
- Display-only (correctly inert): charts, Badge, Avatar, Card, Progress, Spinner,
  Alert, EmptyState, Skeleton, MetricTile, Stepper, OrderStatus, cart/price/product
  pieces, Divider, Paper, Shape, layouts/patterns. Click-through items (Tab,
  ListItem, Sidebar, Breadcrumb, NavBar) already fire their onClick.

## Verified
Headless interaction tests: `<SketchSlider value={20}/>` drags to 85;
`<SketchCheckbox checked/>` toggles off; `<SketchRating rating={4}/>` clicks to 5.
Re-run via the harness in `scripts/` + Storybook.
