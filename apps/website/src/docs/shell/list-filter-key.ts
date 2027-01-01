import { isKeyForList, showList } from './list-choice'

export const FILTER_ID = 'docs-list-filter'

export function focusFilter() {
  if (typeof document != 'undefined') {
    document.getElementById(FILTER_ID)?.focus()
  }
}

export function filterWithSlash() {
  if (typeof document == 'undefined') {
    return
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key == '/' && isKeyForList(event)) {
      event.preventDefault()
      // A closed list comes back, or there would be no field to type in.
      showList()
      focusFilter()
    }
  }

  document.addEventListener('keydown', handleKey)

  return function stopListening() {
    document.removeEventListener('keydown', handleKey)
  }
}
