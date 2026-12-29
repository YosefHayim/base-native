interface TabStop {
  localName: string
  focus: (options: { preventScroll: boolean }) => void
}

interface SheetElement {
  contains: (element: unknown) => boolean
  querySelectorAll: (selector: string) => Iterable<TabStop>
}

interface FrameElement {
  children: Iterable<SheetElement>
}

// The controls type-check without the browser's own types.
declare const document: { activeElement: unknown }

const TAB_STOPS =
  ':is(a, button, input, select, textarea, [tabindex="0"]):not(:disabled, [tabindex="-1"])'

// The pressed button fades out and is then taken away. The focus goes to the
// button that takes its place, so the Tab key doesn't start again at the top.
export function keepFocusInNewSheet(frame: unknown) {
  if (isFrame(frame) == false) {
    return
  }

  const sheets = Array.from(frame.children)
  const newSheet = sheets.at(-1)

  const focusedSheet = sheets.find(function hasFocus(sheet) {
    return sheet.contains(document.activeElement)
  })

  if (newSheet == null || focusedSheet == null || focusedSheet == newSheet) {
    return
  }

  const oldStops = Array.from(focusedSheet.querySelectorAll(TAB_STOPS))
  const newStops = Array.from(newSheet.querySelectorAll(TAB_STOPS))
  const nextStop = pickNextStop(oldStops, newStops)

  // The page must not scroll to a button that is there already.
  nextStop?.focus({ preventScroll: true })
}

// The second button gives the focus to the second button, not to a text field
// that would open the keyboard of a phone.
function pickNextStop(
  oldStops: readonly TabStop[],
  newStops: readonly TabStop[],
): TabStop | undefined {
  const focusedStop = oldStops.find(function isFocused(stop) {
    return stop == document.activeElement
  })

  if (focusedStop == null) {
    return newStops.at(0)
  }

  function isSameKind(stop: TabStop) {
    return stop.localName == focusedStop?.localName
  }

  const oldStopsOfSameKind = oldStops.filter(isSameKind)
  const newStopsOfSameKind = newStops.filter(isSameKind)
  const lastPlace = newStopsOfSameKind.length - 1

  if (lastPlace < 0) {
    return newStops.at(0)
  }

  const place = oldStopsOfSameKind.indexOf(focusedStop)

  return newStopsOfSameKind[Math.min(place, lastPlace)]
}

function isFrame(frame: unknown): frame is FrameElement {
  return typeof frame == 'object' && frame != null && 'children' in frame
}
