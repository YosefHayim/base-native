export interface SectionFooterChange {
  id: string
  // What was changed, such as "Price".
  label: string
  // How it was before. Left out for something new.
  from?: string
  to: string
}

type FooterView = 'rest' | 'changed' | 'saved'

interface FooterMoment {
  changeCount: number
  isSaving: boolean
  hasJustSaved: boolean
}

// A new change matters more than the good news about the last ones.
export function pickFooterView({
  changeCount,
  isSaving,
  hasJustSaved,
}: FooterMoment): FooterView {
  if (changeCount > 0 || isSaving) {
    return 'changed'
  }

  if (hasJustSaved) {
    return 'saved'
  }

  return 'rest'
}

export function listChangeIds(
  changes: readonly SectionFooterChange[],
): string[] {
  return changes.map(function readId(change) {
    return change.id
  })
}

export function listChangeLabels(
  changes: readonly SectionFooterChange[],
): string {
  const labels = changes.map(function readLabel(change) {
    return change.label
  })

  return labels.join(', ')
}
