// For a checkbox, switch or radio group that the app gives no function to call. It
// only shows what is chosen, so a press on it belongs to the row around it, and
// the keyboard doesn't stop at it.
export const ONLY_SHOWN = {
  focusable: false,
  pointerEvents: 'none',
  tabIndex: -1,
} as const
