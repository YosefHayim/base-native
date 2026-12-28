import type { ReactNode } from 'react'

// A label and its control find each other by the id of the control.
export function writeLabelId(controlId: string | undefined) {
  if (controlId == null) {
    return undefined
  }

  return `${controlId}-label`
}

// A name replaces the words that are shown, so the choice is said with it:
// "Category, Travel".
export function nameWithChoice(
  label: string | undefined,
  choice: ReactNode,
): string | undefined {
  if (label == null || typeof choice != 'string') {
    return label
  }

  return `${label}, ${choice}`
}
