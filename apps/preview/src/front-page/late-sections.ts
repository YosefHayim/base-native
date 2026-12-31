import { createLateParts } from '@/docs/window/late-parts'

// Everything below the first window. The build draws it, and its script comes
// after the part that a visitor sees first.
export const lateSections = createLateParts<'frontSections'>(
  async function loadSections() {
    const { Sections } = await import('./sections')

    return Sections
  },
)
