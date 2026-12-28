interface PageElement {
  getAttribute: (name: string) => string | null
  querySelector: (selector: string) => PageElement | null
  removeAttribute: (name: string) => void
  setAttribute: (name: string, value: string) => void
}

const CONTROL =
  'input, textarea, [role=combobox], [role=radiogroup], [role=checkbox], [role=switch], [role=slider]'

// The person hears the note together with the field, not only once when it
// comes. The holder is the box around one field and its words. A field that has
// words of its own, such as a number field, keeps them.
export function tieNoteToField(holder: unknown, noteId: string) {
  if (isPageElement(holder) == false) {
    return untieNothing
  }

  const control = holder.querySelector(CONTROL)

  if (control == null) {
    return untieNothing
  }

  const otherIds = listOtherNoteIds(control, noteId)

  writeNoteIds(control, [...otherIds, noteId])

  return function untieNote() {
    writeNoteIds(control, listOtherNoteIds(control, noteId))
  }
}

function listOtherNoteIds(control: PageElement, noteId: string) {
  const writtenIds = control.getAttribute('aria-describedby') ?? ''

  return writtenIds.split(' ').filter(function isOtherNote(writtenId) {
    return writtenId != '' && writtenId != noteId
  })
}

function writeNoteIds(control: PageElement, noteIds: readonly string[]) {
  if (noteIds.length == 0) {
    control.removeAttribute('aria-describedby')
    return
  }

  control.setAttribute('aria-describedby', noteIds.join(' '))
}

function isPageElement(element: unknown): element is PageElement {
  return (
    typeof element == 'object' && element != null && 'querySelector' in element
  )
}

function untieNothing() {
  return
}
