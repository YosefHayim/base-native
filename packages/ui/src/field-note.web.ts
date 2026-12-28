interface PageElement {
  querySelector: (selector: string) => PageElement | null
  removeAttribute: (name: string) => void
  setAttribute: (name: string, value: string) => void
}

const CONTROL =
  'input, textarea, [role=combobox], [role=radiogroup], [role=checkbox], [role=switch], [role=slider]'

// The person hears the note together with the field, not only once when it
// comes. The holder is the box around one field and its words.
export function tieNoteToField(holder: unknown, noteId: string) {
  if (isPageElement(holder) == false) {
    return untieNothing
  }

  const control = holder.querySelector(CONTROL)

  control?.setAttribute('aria-describedby', noteId)

  return function untieNote() {
    control?.removeAttribute('aria-describedby')
  }
}

function isPageElement(element: unknown): element is PageElement {
  return (
    typeof element == 'object' && element != null && 'querySelector' in element
  )
}

function untieNothing() {
  return
}
