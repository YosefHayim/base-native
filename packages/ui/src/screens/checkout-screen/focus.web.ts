interface FocusedElement {
  matches: (selector: string) => boolean
}

interface NewsElement {
  tabIndex: number
  style: { outline: string }
  focus: (options: { preventScroll: boolean }) => void
}

interface BrowserPage {
  activeElement: FocusedElement | null
  body: FocusedElement
}

// The controls type-check without the browser's own types.
declare const document: BrowserPage

// A browser takes the focus from a button that can't be pressed any more. The
// words that came for it get it, unless somebody went somewhere else.
export function focusLostByPressing(news: unknown) {
  const { activeElement, body } = document
  const isLost =
    activeElement == null ||
    activeElement == body ||
    activeElement.matches(':disabled')

  if (isLost == false || isNewsElement(news) == false) {
    return
  }

  news.tabIndex = -1
  news.style.outline = 'none'
  news.focus({ preventScroll: true })
}

function isNewsElement(news: unknown): news is NewsElement {
  return typeof news == 'object' && news != null && 'tabIndex' in news
}
