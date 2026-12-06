/**
 * Stacking for portalled layers. Menus, tooltips and other floating panels sit above the dialog
 * family (which uses 9998 and 9999), so a menu opened inside a modal is not hidden behind it.
 */
export const floatingZIndex = 10001;
