import { createRememberedChoice } from '@/docs/theme/remembered-choice'
import { narrowestWindowWithList } from '@/docs/window/window-widths'

export const CLOSE_LIST_ID = 'docs-list-close'
export const OPEN_LIST_ID = 'docs-list-open'
export const LIST_KEY = '['

const LIST_CHOICE_KEY = 'touchmade-list'
// Style rules move the list away while the root of the page has this.
const LIST_ATTRIBUTE = 'data-list'

const listChoice = createRememberedChoice({
  key: LIST_CHOICE_KEY,
  choices: ['open', 'closed'],
})

// A narrower window shows the list as a drawer, which opens with the menu.
export function hasListColumn() {
  return window.matchMedia(`(width >= ${narrowestWindowWithList}px)`).matches
}

export function isListClosed() {
  return document.documentElement.getAttribute(LIST_ATTRIBUTE) == 'closed'
}

export function closeList() {
  listChoice.saveChoice('closed')
  document.documentElement.setAttribute(LIST_ATTRIBUTE, 'closed')
  focusOnceShown(OPEN_LIST_ID)
}

export function openList() {
  listChoice.saveChoice('open')
  document.documentElement.removeAttribute(LIST_ATTRIBUTE)
  focusOnceShown(CLOSE_LIST_ID)
}

// For a list that was closed. A drawer has its own button, so it stays as it is.
export function showList() {
  if (isListClosed() && hasListColumn()) {
    openList()
  }
}

// The button that was pressed is gone, so the keyboard moves to the other one.
function focusOnceShown(buttonId: string) {
  document.getElementById(buttonId)?.focus()
}

// Runs inside the built page before its first drawing, so a closed list is
// never seen open first.
export const applyListChoiceEarly = `
try {
  if (localStorage.getItem('${LIST_CHOICE_KEY}') == 'closed') {
    document.documentElement.setAttribute('${LIST_ATTRIBUTE}', 'closed')
  }
} catch (error) {
  console.warn({ error })
}
`
