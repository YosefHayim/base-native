interface PageElement {
  inert: boolean
  parentElement: PageElement | null
  focus: (options: { preventScroll: boolean }) => void
}

// The controls type-check without the browser's own types.
declare const document: { body: PageElement }

export function focusOn(target: unknown) {
  if (isPageElement(target)) {
    target.focus({ preventScroll: true })
  }
}

// An open window pulls the focus back into itself. While the menu goes back that
// has to stop, so the page can focus what it wants.
export function letPageHaveFocus(cross: unknown, pageButton: unknown) {
  const menuWindow = findWindowOnPage(cross)

  if (menuWindow == null || menuWindow.inert) {
    return
  }

  menuWindow.inert = true
  focusOn(pageButton)
}

// A menu that opens again on its way back holds the focus again.
export function holdFocusInMenu(cross: unknown) {
  const menuWindow = findWindowOnPage(cross)

  if (menuWindow == null || menuWindow.inert == false) {
    return
  }

  menuWindow.inert = false
  focusOn(cross)
}

// Every open window is an element of its own at the end of the page.
function findWindowOnPage(cross: unknown): PageElement | null {
  if (isPageElement(cross) == false) {
    return null
  }

  let menuWindow = cross

  while (
    menuWindow.parentElement != null &&
    menuWindow.parentElement != document.body
  ) {
    menuWindow = menuWindow.parentElement
  }

  return menuWindow
}

function isPageElement(element: unknown): element is PageElement {
  return typeof element == 'object' && element != null && 'inert' in element
}
