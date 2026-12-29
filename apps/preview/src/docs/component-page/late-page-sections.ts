import { use } from 'react'

import { createLateParts } from '@/docs/window/late-parts'
import type { FactsProps } from './facts'
import type { PageBarProps } from './page-bar'
import type { PageSectionsProps } from './page-sections'

// They are counted for every component, in one long list.
export const pageFacts = createLateParts<'facts', FactsProps>(
  async function loadFacts() {
    const { Facts } = await import('./facts')

    return Facts
  },
)

export const pageBars = createLateParts<'bar', PageBarProps>(
  async function loadBar() {
    const { PageBar } = await import('./page-bar')

    return PageBar
  },
)

// Everything below the stage. Nobody can reach it before the stage was there.
export const pageSections = createLateParts<'sections', PageSectionsProps>(
  async function loadSections() {
    const { PageSections } = await import('./page-sections')

    return PageSections
  },
)

// All at once, before anybody draws them.
export function loadPageParts() {
  pageFacts.loadAhead('facts')
  pageBars.loadAhead('bar')
  pageSections.loadAhead('sections')
}

// A page that the build drew is there already, and its parts wake up one after
// the other. A page that somebody opens from another one has nothing to show in
// their place, so it arrives as a whole, or says that it is lost.
export function useWholePage(wasBuiltAhead: boolean) {
  if (wasBuiltAhead) {
    return
  }

  loadPageParts()

  if (pageFacts.find('facts') == null) {
    use(pageFacts.load('facts'))
  }

  if (pageBars.find('bar') == null) {
    use(pageBars.load('bar'))
  }

  if (pageSections.find('sections') == null) {
    use(pageSections.load('sections'))
  }
}
