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
