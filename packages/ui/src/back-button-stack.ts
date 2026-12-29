// What stands open on the page, in the order it opened. A window of its own
// hears the back button before the page does, so it asks here first.
interface OpenOnPage {
  openedAt: number
  close: () => void
}

const openOnPage: OpenOnPage[] = []
let openingCount = 0

export function countOpening(): number {
  openingCount += 1

  return openingCount
}

export function joinBackButtonStack(close: () => void): () => void {
  const opened = { openedAt: countOpening(), close }

  openOnPage.push(opened)

  return function leaveBackButtonStack() {
    openOnPage.splice(openOnPage.indexOf(opened), 1)
  }
}

// What opened last closes first: a list inside the window, or else the window.
export function closeLastOpened(
  windowOpenedAt: number,
  closeWindow: () => void,
) {
  const last = openOnPage.at(-1)

  if (last == null || last.openedAt < windowOpenedAt) {
    closeWindow()
    return
  }

  last.close()
}
