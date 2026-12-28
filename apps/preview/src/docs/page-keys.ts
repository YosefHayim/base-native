// A single key such as "/" or "4" belongs to the page only while nothing on it
// has the focus.
export function isForThePage(event: KeyboardEvent) {
  const hasOtherKey = event.metaKey || event.ctrlKey || event.altKey

  return event.target == document.body && hasOtherKey == false
}
