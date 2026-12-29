import { readNextRow, readSidewaysStep } from '../overlays/panel-keys'
import type { ArrowKeyGroup } from './arrow-keys-page'

interface PageElement {
  addEventListener: PageListening
  removeEventListener: PageListening
  click: () => void
  focus: () => void
  matches: (selector: string) => boolean
  querySelectorAll: (selector: string) => Iterable<PageElement>
  setAttribute: (name: string, value: string) => void
}

interface PageKeyEvent {
  altKey: boolean
  ctrlKey: boolean
  key: string
  metaKey: boolean
  shiftKey: boolean
  preventDefault: () => void
}

type PageListening = (
  name: 'keydown',
  listener: (event: PageKeyEvent) => void,
) => void

declare const document: { activeElement: unknown }

const CHOSEN_STOP = '[aria-selected=true], [aria-checked=true]'

// Tab reaches the chosen one, or the first one while nothing is chosen. The
// arrow keys reach the others.
export function keepOneTabStop(
  group: unknown,
  stopRole: ArrowKeyGroup['stopRole'],
) {
  if (isPageElement(group) == false) {
    return
  }

  const stops = listStops(group, stopRole)
  const chosenStop = stops.find(function isChosen(stop) {
    return stop.matches(CHOSEN_STOP)
  })
  const tabStop = chosenStop ?? stops[0]

  for (const stop of stops) {
    stop.setAttribute('tabindex', '-1')
  }

  tabStop?.setAttribute('tabindex', '0')
}

// The arrow key moves the focus and chooses at once, as in a browser's own
// radio buttons.
export function followArrowKeys({
  group,
  stopRole,
  axis,
  isRightToLeft,
}: ArrowKeyGroup) {
  if (isPageElement(group) == false) {
    return stopNothing
  }

  const walkedGroup = group

  function walkAlong(event: PageKeyEvent) {
    const isShortcut =
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
    const stops = listStops(walkedGroup, stopRole)
    const currentStop = stops.findIndex(function hasFocus(stop) {
      return stop == document.activeElement
    })

    if (isShortcut || currentStop == -1) {
      return
    }

    const nextStop = readNextRow({
      key: readKeyAlong(event.key, axis, isRightToLeft),
      rowCount: stops.length,
      currentRow: currentStop,
      isRound: true,
    })

    if (nextStop == null) {
      return
    }

    event.preventDefault()
    stops[nextStop]?.focus()
    stops[nextStop]?.click()
  }

  // React Native has no word for the way a list runs.
  if (axis == 'down') {
    walkedGroup.setAttribute('aria-orientation', 'vertical')
  }

  walkedGroup.addEventListener('keydown', walkAlong)

  return function stopFollowing() {
    walkedGroup.removeEventListener('keydown', walkAlong)
  }
}

// Turns a key into the one that walks down a list, or into none.
function readKeyAlong(
  key: string,
  axis: ArrowKeyGroup['axis'],
  isRightToLeft: boolean,
): string {
  const step = readSidewaysStep(key, isRightToLeft)

  if (step != null && axis == 'down') {
    return ''
  }

  if (step == 'forward') {
    return 'ArrowDown'
  }

  if (step == 'back') {
    return 'ArrowUp'
  }

  const isUpOrDown = key == 'ArrowDown' || key == 'ArrowUp'

  if (isUpOrDown && axis == 'sideways') {
    return ''
  }

  return key
}

function listStops(
  group: PageElement,
  stopRole: ArrowKeyGroup['stopRole'],
): PageElement[] {
  const stops = [...group.querySelectorAll(`[role=${stopRole}]`)]

  return stops.filter(function canBeChosen(stop) {
    return stop.matches('[aria-disabled=true]') == false
  })
}

function isPageElement(element: unknown): element is PageElement {
  return typeof element == 'object' && element != null && 'matches' in element
}

function stopNothing() {
  return
}
