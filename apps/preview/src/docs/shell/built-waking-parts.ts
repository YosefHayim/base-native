import { Facts } from '@/docs/component-page/facts'
import {
  pageBars,
  pageFacts,
  pageSections,
} from '@/docs/component-page/late-page-sections'
import { PageBar } from '@/docs/component-page/page-bar'
import { PageSections } from '@/docs/component-page/page-sections'
import { ComponentList } from './component-list'
import { DocsFooter } from './docs-footer'
import { componentLists, docsFooters } from './late-shell-parts'

export const builtWakingParts = {
  list: ComponentList,
  footer: DocsFooter,
  facts: Facts,
  bar: PageBar,
  sections: PageSections,
}

// Only the build calls this, so every page is complete before its scripts.
export function addBuiltWakingParts() {
  componentLists.addAll(builtWakingParts)
  docsFooters.addAll(builtWakingParts)
  pageFacts.addAll(builtWakingParts)
  pageBars.addAll(builtWakingParts)
  pageSections.addAll(builtWakingParts)
}
