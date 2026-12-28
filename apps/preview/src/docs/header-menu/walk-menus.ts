import type { MenuName } from './menus'

const WORD_STOPS = '.menu-item>a,.menu-item>button'
const PANEL_STOPS = '.menu-panel[data-open=true] a[data-testid=menu-link]'

export function focusFirstLink(name: MenuName) {
  const firstLink = document.querySelector<HTMLElement>(`#menu-panel-${name} a`)

  firstLink?.focus({ preventScroll: true })
}

export function focusMenuButton(name: MenuName | null) {
  document.getElementById(`menu-button-${name}`)?.focus()
}

// Sideways through the words of the header.
export function walkThroughWords(event: KeyboardEvent) {
  const word = event.target

  if (word instanceof HTMLElement && word.matches(WORD_STOPS)) {
    moveFocus(event, WORD_STOPS, pickSidewaysStep(event.key, word))
  }
}

// Down and up through the links of the open panel. Above the first one is the
// button that opened it.
export function walkThroughPanel(
  event: KeyboardEvent,
  openName: MenuName | null,
) {
  const link = event.target

  if (
    link instanceof HTMLElement == false ||
    link.matches(PANEL_STOPS) == false
  ) {
    return
  }

  const isFirstLink = link == document.querySelector(PANEL_STOPS)

  if (isFirstLink && event.key == 'ArrowUp') {
    event.preventDefault()
    focusMenuButton(openName)

    return
  }

  moveFocus(event, PANEL_STOPS, pickDownwardsStep(event.key))
}

function moveFocus(event: KeyboardEvent, stopNames: string, step: number) {
  if (step == 0) {
    return
  }

  event.preventDefault()

  const stops = [...document.querySelectorAll<HTMLElement>(stopNames)]
  const place = stops.findIndex(function hasFocus(stop) {
    return stop == event.target
  })

  stops[place + step]?.focus()
}

function pickDownwardsStep(key: string) {
  switch (key) {
    case 'ArrowDown':
      return 1

    case 'ArrowUp':
      return -1

    default:
      return 0
  }
}

function pickSidewaysStep(key: string, word: Element) {
  const isRightToLeft = getComputedStyle(word).direction == 'rtl'

  if (key != 'ArrowRight' && key != 'ArrowLeft') {
    return 0
  }

  // In a page from right to left the next word stands on the left.
  const leadsToNextWord = (key == 'ArrowLeft') == isRightToLeft

  if (leadsToNextWord) {
    return 1
  }

  return -1
}
