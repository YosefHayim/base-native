import en from '../en.json'

import {
  type CatalogueHref,
  type CatalogueLiveEntry,
  catalogueEntries,
  pickEntriesInGroup,
} from './catalogue'

export interface DocsLink {
  href: '/' | '/components' | '/screens' | '/benchmark' | CatalogueHref
  label: string
}

export interface DocsGroup {
  title: string
  links: DocsLink[]
}

function createComponentLink(entry: CatalogueLiveEntry): DocsLink {
  return {
    href: entry.href,
    label: entry.name,
  }
}

const componentEntries = pickEntriesInGroup(catalogueEntries, 'component')
export const componentLinks = componentEntries.map(createComponentLink)

const screenEntries = pickEntriesInGroup(catalogueEntries, 'screen')
const screenLinks = screenEntries.map(createComponentLink)

export const docsGroups: DocsGroup[] = [
  {
    title: en.sectionsGroup,
    links: [
      { href: '/', label: en.introductionLink },
      { href: '/components', label: en.componentsLink },
      { href: '/screens', label: en.screensLink },
      { href: '/benchmark', label: en.benchmarkLink },
    ],
  },
  {
    title: en.componentsGroup,
    links: componentLinks,
  },
  {
    title: en.screensGroup,
    links: screenLinks,
  },
]
