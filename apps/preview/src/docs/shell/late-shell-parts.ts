import { createLateParts } from '@/docs/window/late-parts'
import type { ComponentListProps } from './component-list'
import type { DocsFooterProps } from './docs-footer'

// What stands around the page and is not needed first. On a phone the list is a
// closed drawer, and the footer is always below the window.
export const componentLists = createLateParts<'list', ComponentListProps>(
  async function loadList() {
    const { ComponentList } = await import('./component-list')

    return ComponentList
  },
)

export const docsFooters = createLateParts<'footer', DocsFooterProps>(
  async function loadFooter() {
    const { DocsFooter } = await import('./docs-footer')

    return DocsFooter
  },
)
