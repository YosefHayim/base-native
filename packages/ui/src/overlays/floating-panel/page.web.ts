import type {
  KeyboardPanel,
  MenuButton,
  TriggerBar,
  WindowPoint,
} from './floating-panel-page'
import {
  findTypedRow,
  isLetter,
  readNextRow,
  readSidewaysStep,
} from './panel-keys'

interface PageElement {
  id: string
  style: object
  parentElement: PageElement | null
  textContent: string
  addEventListener: PageListening
  removeEventListener: PageListening
  click: () => void
  closest: (selector: string) => PageElement | null
  contains: (element: unknown) => boolean
  focus: (options?: { preventScroll: boolean }) => void
  getAttribute: (name: string) => string | null
  getBoundingClientRect: () => { left: number; bottom: number }
  matches: (selector: string) => boolean
  querySelector: (selector: string) => PageElement | null
  querySelectorAll: (selector: string) => Iterable<PageElement>
  removeAttribute: (name: string) => void
  scrollIntoView: (options: { block: 'nearest' }) => void
  setAttribute: (name: string, value: string) => void
  showPopover?: () => void
}

interface PageEvent {
  altKey: boolean
  button: number
  clientX: number
  clientY: number
  ctrlKey: boolean
  defaultPrevented: boolean
  key: string
  metaKey: boolean
  pointerType: string
  shiftKey: boolean
  target: unknown
  preventDefault: () => void
  stopPropagation: () => void
}

type PageListening = (
  name:
    | 'contextmenu'
    | 'focusin'
    | 'keydown'
    | 'mousedown'
    | 'pointerdown'
    | 'pointerleave'
    | 'pointermove',
  listener: (event: PageEvent) => void,
  isCapturing?: boolean,
) => void

declare const document: {
  activeElement: PageElement | null
  body: PageElement
  addEventListener: PageListening
  removeEventListener: PageListening
}
declare class MutationObserver {
  constructor(onChange: () => void)
  observe(
    element: PageElement,
    options: { childList: boolean; subtree: boolean },
  ): void
  disconnect(): void
}
declare const window: { scrollX: number; scrollY: number }
declare const queueMicrotask: (runAfterThisStep: () => void) => void

const ROWS =
  '[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio], [role=option]'
const CHOSEN_ROW = '[aria-selected=true], [aria-checked=true]'
// Of all days in a calendar, only the one to start from can be reached by Tab.
const FIRST_DAY_OR_WHEEL =
  '[aria-pressed][tabindex="0"], [aria-selected][tabindex="0"], [role=slider][tabindex="0"]'
const FOCUSABLE =
  'button:not([tabindex="-1"]), input, textarea, a[href], [tabindex="0"]'
// Tab reaches only one button of a menubar, but each can open a menu.
const OPENER = `[aria-haspopup], ${FOCUSABLE}`

const TYPING_PAUSE_MILLISECONDS = 600

let wasKeyPressedLast = false
let wasTabPressedLast = false

function rememberKey({ key }: PageEvent) {
  wasKeyPressedLast = true

  // Shift on its way to Shift and Tab changes nothing.
  if (key != 'Shift') {
    wasTabPressedLast = key == 'Tab'
  }
}

function rememberPointer() {
  wasKeyPressedLast = false
  wasTabPressedLast = false
}

export function isFocusFromTab() {
  return wasTabPressedLast
}

// Pages are also built ahead of time, where there is no document.
if (typeof document != 'undefined') {
  document.addEventListener('keydown', rememberKey, true)
  document.addEventListener('pointerdown', rememberPointer, true)
}

// A panel can open from inside another one. The last one is on top, and only
// that one answers Escape or a press beside it.
const openPanels: unknown[] = []

function isTopPanel(panel: unknown) {
  return openPanels.at(-1) == panel
}

function forgetOpenPanel(panel: unknown) {
  openPanels.splice(openPanels.lastIndexOf(panel), 1)
}

export function followPanelKeys({
  panel,
  opener,
  field,
  keys,
  isRightToLeft,
  hasNeighbours,
  onClose,
  onMark,
  onSideways,
}: KeyboardPanel) {
  if (isPageElement(panel) == false) {
    return stopNothing
  }

  const card = panel
  const focusBefore = document.activeElement
  const takesFocus = keys != null && keys != 'links' && field == null
  let keySource = card
  let typed = ''
  let typingPause: ReturnType<typeof setTimeout> | null = null
  let markedRow: PageElement | null = null

  if (isPageElement(field)) {
    keySource = field
  }

  // Some browsers give a pressed button no focus, so it is asked first.
  function findOpener() {
    if (isPageElement(opener) == false) {
      return focusBefore
    }

    if (opener.matches(OPENER)) {
      return opener
    }

    return opener.querySelector(OPENER) ?? focusBefore
  }

  function listRows() {
    const rows = [...card.querySelectorAll(ROWS)]

    return rows.filter(function canBeChosen(row) {
      return row.getAttribute('aria-disabled') != 'true'
    })
  }

  function findCurrentRow(rows: PageElement[]) {
    return rows.findIndex(function isCurrent(row) {
      return row == document.activeElement || row == markedRow
    })
  }

  function goToRow(row: PageElement | undefined) {
    if (row == null) {
      return
    }

    if (takesFocus) {
      row.focus()
      return
    }

    markedRow = row
    onMark(row.id)
    keySource.setAttribute('aria-activedescendant', row.id)
    row.scrollIntoView({ block: 'nearest' })
  }

  function focusFirst() {
    card.setAttribute('tabindex', '-1')

    // A search in the panel can ask for the focus by itself.
    if (keys == 'dialog' && card.contains(document.activeElement)) {
      return
    }

    if (keys == 'dialog') {
      const mainPart = card.querySelector(FIRST_DAY_OR_WHEEL)

      focusQuietly(mainPart ?? card.querySelector(FOCUSABLE) ?? card)
      return
    }

    const [firstRow] = listRows()

    if (keys == 'list') {
      focusQuietly(card.querySelector(CHOSEN_ROW) ?? firstRow ?? card)
      return
    }

    // Opened by mouse, no row is marked until the mouse is on one.
    if (wasKeyPressedLast && firstRow != null) {
      focusQuietly(firstRow)
      return
    }

    focusQuietly(card)
  }

  function stepSideways(row: PageElement | undefined, key: string) {
    const step = readSidewaysStep(key, isRightToLeft)

    if (step == null) {
      return false
    }

    if (step == 'forward' && row != null && opensSubmenu(row)) {
      enterSubmenu(row)
      return true
    }

    const submenu = row?.closest('[role=menu]')

    if (step == 'back' && submenu != null && submenu != card) {
      const subTrigger = submenu.parentElement?.querySelector(
        '[aria-haspopup=menu]',
      )

      subTrigger?.click()
      subTrigger?.focus()
      return true
    }

    if (hasNeighbours == false) {
      return false
    }

    onSideways(step)
    return true
  }

  function enterSubmenu(subTrigger: PageElement) {
    if (subTrigger.getAttribute('aria-expanded') != 'true') {
      subTrigger.click()
    }

    // The rows of the submenu are drawn by then.
    requestAnimationFrame(function focusFirstSubRow() {
      const rows = listRows()

      rows[rows.indexOf(subTrigger) + 1]?.focus()
    })
  }

  function jumpToTyped(letter: string, rows: PageElement[]) {
    const rowWords = rows.map(function readWords(row) {
      return row.textContent
    })

    typed += letter

    if (typingPause != null) {
      clearTimeout(typingPause)
    }

    typingPause = setTimeout(function forgetTyped() {
      typed = ''
    }, TYPING_PAUSE_MILLISECONDS)

    const typedRow = findTypedRow({
      rowWords,
      typed,
      currentRow: findCurrentRow(rows),
    })

    if (typedRow != null) {
      goToRow(rows[typedRow])
    }
  }

  function pressRow(row: PageElement | undefined) {
    if (row == null) {
      return false
    }

    if (opensSubmenu(row)) {
      enterSubmenu(row)
      return true
    }

    row.click()
    return true
  }

  // Answers whether the key was for the rows.
  function handleRowKey(key: string) {
    const rows = listRows()
    const currentRow = findCurrentRow(rows)
    const nextRow = readNextRow({
      key,
      rowCount: rows.length,
      currentRow,
      isRound: keys == 'menu',
    })
    const isKeyOfField = field != null && key != 'ArrowDown' && key != 'ArrowUp'

    if (key == 'Enter') {
      return pressRow(rows[currentRow])
    }

    if (isKeyOfField) {
      return false
    }

    if (nextRow != null) {
      goToRow(rows[nextRow])
      return true
    }

    if (key == ' ' && typed == '') {
      pressRow(rows[currentRow])
      return true
    }

    if (isLetter(key)) {
      jumpToTyped(key, rows)
      return true
    }

    return stepSideways(rows[currentRow], key)
  }

  function handleKey(event: PageEvent) {
    const isShortcut = event.altKey || event.ctrlKey || event.metaKey

    if (event.defaultPrevented || isShortcut) {
      return
    }

    // The focus goes back to the button first, and Tab then leaves from there.
    if (event.key == 'Tab') {
      event.stopPropagation()
      onClose()
      return
    }

    if (handleRowKey(event.key)) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  // Only the panel closes, not also a dialog that it was opened from.
  function closeOnEscape(event: PageEvent) {
    if (event.key != 'Escape' || isTopPanel(card) == false) {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    onClose()
  }

  // The mouse and the keys share one marked row.
  function pointAtRow(event: PageEvent) {
    if (event.pointerType != 'mouse' || isPageElement(event.target) == false) {
      return
    }

    const row = event.target.closest(ROWS)

    if (row == null || row == document.activeElement || row == markedRow) {
      return
    }

    if (takesFocus) {
      focusQuietly(row)
      return
    }

    goToRow(row)
  }

  function leaveRows() {
    if (takesFocus) {
      focusQuietly(card)
    }
  }

  if (takesFocus) {
    focusFirst()
  }

  // A press on a row must not take the focus out of the field.
  function keepFieldFocus(event: PageEvent) {
    if (field != null) {
      event.preventDefault()
    }
  }

  function walkLinks(event: PageEvent) {
    const links = [...card.querySelectorAll(FOCUSABLE)]
    const currentLink = findCurrentRow(links)
    const nextLink = readNextRow({
      key: event.key,
      rowCount: links.length,
      currentRow: currentLink,
      isRound: false,
    })

    if (nextLink == null) {
      return
    }

    event.preventDefault()

    // Up from the first link goes back to the button.
    if (event.key == 'ArrowUp' && currentLink == 0) {
      findOpener()?.focus()
      return
    }

    links[nextLink]?.focus()
  }

  function goDownToLinks(event: PageEvent) {
    const isAtOpener = document.activeElement == findOpener()

    if (keys == 'links' && isAtOpener && event.key == 'ArrowDown') {
      event.preventDefault()
      card.querySelector(FOCUSABLE)?.focus()
    }
  }

  // Typing in the field can take the marked row away. The mark then goes to the
  // first row that is left.
  function moveLostMark() {
    if (markedRow == null || card.contains(markedRow)) {
      return
    }

    const [firstRow] = listRows()

    if (firstRow != null) {
      goToRow(firstRow)
      return
    }

    markedRow = null
    onMark(null)
    keySource.removeAttribute('aria-activedescendant')
  }

  const rowChanges = new MutationObserver(moveLostMark)

  openPanels.push(card)
  card.addEventListener('mousedown', keepFieldFocus)

  if (field != null) {
    rowChanges.observe(card, { childList: true, subtree: true })
  }

  if (keys == 'links') {
    card.addEventListener('keydown', walkLinks)
    document.addEventListener('keydown', goDownToLinks)
  }

  if (keys == 'menu' || keys == 'list') {
    keySource.addEventListener('keydown', handleKey)
    card.addEventListener('pointermove', pointAtRow)
    card.addEventListener('pointerleave', leaveRows)
  }

  // What is in a dialog may need Escape first: a calendar goes back to its days.
  if (keys != 'dialog') {
    document.addEventListener('keydown', closeOnEscape, true)
  }

  return function stopFollowing() {
    forgetOpenPanel(card)
    rowChanges.disconnect()
    document.removeEventListener('keydown', closeOnEscape, true)
    document.removeEventListener('keydown', goDownToLinks)
    keySource.removeEventListener('keydown', handleKey)
    keySource.removeAttribute('aria-activedescendant')

    if (markedRow != null) {
      onMark(null)
    }

    if (typingPause != null) {
      clearTimeout(typingPause)
    }

    const button = findOpener()
    const givesFocusBack = takesFocus || keys == 'links'

    if (givesFocusBack == false) {
      return
    }

    // The window around the panel holds on to the focus until it is gone.
    queueMicrotask(function giveFocusBack() {
      const focused = document.activeElement
      const isLeftOver = focused == null || focused == document.body

      // The next menu or a dialog may have taken it already.
      if (isLeftOver && button != null) {
        focusQuietly(button)
      }
    })
  }
}

// The arrow keys walk along a menubar or along the buttons of a navigation.
export function followTriggerKeys({
  bar,
  triggerRole,
  isRightToLeft,
}: TriggerBar) {
  if (isPageElement(bar) == false) {
    return stopNothing
  }

  const menubar = bar
  const triggerSelectors = {
    menuitem: '[role=menuitem]',
    button: 'button[aria-expanded]',
  }

  function listTriggers() {
    return [...menubar.querySelectorAll(triggerSelectors[triggerRole])]
  }

  function keepOneTabStop(tabStop: PageElement | undefined) {
    for (const trigger of listTriggers()) {
      trigger.setAttribute('tabindex', '-1')
    }

    tabStop?.setAttribute('tabindex', '0')
  }

  function rememberTabStop({ target }: PageEvent) {
    if (isPageElement(target) && listTriggers().includes(target)) {
      keepOneTabStop(target)
    }
  }

  function walkAlong(event: PageEvent) {
    const triggers = listTriggers()
    const currentTrigger = triggers.findIndex(function hasFocus(trigger) {
      return trigger == document.activeElement
    })

    if (currentTrigger == -1) {
      return
    }

    const nextTrigger = readNextRow({
      key: readKeyAlong(event.key, isRightToLeft),
      rowCount: triggers.length,
      currentRow: currentTrigger,
      isRound: true,
    })

    if (nextTrigger != null) {
      event.preventDefault()
      triggers[nextTrigger]?.focus()
    }
  }

  if (triggerRole == 'menuitem') {
    const [firstTrigger] = listTriggers()

    keepOneTabStop(firstTrigger)
    menubar.addEventListener('focusin', rememberTabStop)
  }

  menubar.addEventListener('keydown', walkAlong)

  return function stopFollowing() {
    menubar.removeEventListener('focusin', rememberTabStop)
    menubar.removeEventListener('keydown', walkAlong)
  }
}

function readKeyAlong(key: string, isRightToLeft: boolean): string {
  if (key == 'Home' || key == 'End') {
    return key
  }

  const step = readSidewaysStep(key, isRightToLeft)

  if (step == 'forward') {
    return 'ArrowDown'
  }

  if (step == 'back') {
    return 'ArrowUp'
  }

  return ''
}

// A right click opens the menu at the mouse. The menu key and Shift with F10
// send the same event, and then it opens at the button.
export function followContextMenu({
  button,
  opensByEnter,
  onOpen,
}: MenuButton) {
  if (isPageElement(button) == false) {
    return stopNothing
  }

  const trigger = button

  function openAtMouse(event: PageEvent) {
    // A finger that stays down already opens it as a long press.
    if (event.pointerType == 'touch') {
      return
    }

    event.preventDefault()

    // On a Mac, Control with a click is a right click.
    if (event.button == 2 || event.ctrlKey) {
      onOpen({ left: event.clientX, top: event.clientY })
      return
    }

    openAtButton()
  }

  function openAtButton() {
    const { left, bottom } = trigger.getBoundingClientRect()

    onOpen({ left, top: bottom })
  }

  // A Mac has no menu key, so Enter opens it there too, where it is free.
  function openByKey(event: PageEvent) {
    const isMenuKey =
      event.key == 'ContextMenu' || (event.shiftKey && event.key == 'F10')

    if (isMenuKey || (opensByEnter && event.key == 'Enter')) {
      event.preventDefault()
      openAtButton()
    }
  }

  trigger.addEventListener('contextmenu', openAtMouse)
  trigger.addEventListener('keydown', openByKey)

  return function stopFollowing() {
    trigger.removeEventListener('contextmenu', openAtMouse)
    trigger.removeEventListener('keydown', openByKey)
  }
}

export function followPressOutside(
  [panel, button]: readonly [panel: unknown, button: unknown],
  onPressOutside: () => void,
) {
  function closeOnPress({ target }: PageEvent) {
    if (isTopPanel(panel) == false) {
      return
    }

    const parts = [panel, button]
    const isInside = parts.some(function holdsPress(part) {
      return isPageElement(part) && part.contains(target)
    })

    if (isInside == false) {
      onPressOutside()
    }
  }

  document.addEventListener('pointerdown', closeOnPress, true)

  return function stopFollowing() {
    document.removeEventListener('pointerdown', closeOnPress, true)
  }
}

// The layer has no size, so it covers nothing itself.
const LAYER_STYLE = {
  position: 'fixed',
  inset: '0 auto auto 0',
  width: '0',
  height: '0',
  overflow: 'visible',
}

// The browser draws a popover above everything, and no box on the page can cut
// it off. A manual one leaves the focus and the page alone.
export function raiseLayer(layer: unknown) {
  if (isPageElement(layer) == false) {
    return
  }

  Object.assign(layer.style, LAYER_STYLE)
  layer.setAttribute('popover', 'manual')
  layer.showPopover?.()
}

// React Native draws every window as a dialog. A menu or a list in it says
// itself what it is, so a screen reader would hear of a second, empty one.
export function silenceWindow(layer: unknown) {
  if (isPageElement(layer) == false) {
    return
  }

  const dialog = layer.closest('[aria-modal=true]')

  dialog?.removeAttribute('role')
  dialog?.removeAttribute('aria-modal')
}

// React Native has no words for the roles that only a browser knows.
export function nameRole(element: unknown, role: string) {
  if (isPageElement(element)) {
    element.setAttribute('role', role)
  }
}

// A closed hint has no words, so a screen reader then ignores this.
export function describeButton(button: unknown, hint: unknown) {
  if (isPageElement(button) && isPageElement(hint)) {
    let describedPart = button

    // A plain box around a child is no button: the button is inside. A dialog
    // has a role, and keeps its own description.
    if (button.matches('div:not([role])')) {
      describedPart = button.querySelector(FOCUSABLE) ?? button
    }

    describedPart.setAttribute('aria-describedby', hint.id)
  }
}

export function readWindowPoint(pressed: {
  pageX: number
  pageY: number
}): WindowPoint {
  return {
    left: pressed.pageX - window.scrollX,
    top: pressed.pageY - window.scrollY,
  }
}

function opensSubmenu(row: PageElement) {
  return row.getAttribute('aria-haspopup') == 'menu'
}

function focusQuietly(element: PageElement) {
  element.focus({ preventScroll: true })
}

function isPageElement(element: unknown): element is PageElement {
  return typeof element == 'object' && element != null && 'closest' in element
}

function stopNothing() {
  return
}
