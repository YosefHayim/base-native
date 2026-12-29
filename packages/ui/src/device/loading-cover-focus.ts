// On a phone nothing holds the keyboard focus after a press, so nothing is lost.
export function rememberFocus() {
  return function giveFocusBack() {}
}
