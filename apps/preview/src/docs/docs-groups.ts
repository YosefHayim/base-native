import en from '../en.json'

import {
  type CatalogueEntry,
  type CatalogueHref,
  type CatalogueLiveEntry,
  catalogueEntries,
} from './catalogue'

export interface DocsLink {
  href: '/' | '/components' | '/benchmark' | CatalogueHref
  label: string
}

export interface DocsGroup {
  title: string
  links: DocsLink[]
}

function isLiveEntry(entry: CatalogueEntry): entry is CatalogueLiveEntry {
  const isLive = entry.kind == 'live'

  return isLive
}

function createComponentLink(entry: CatalogueLiveEntry): DocsLink {
  return {
    href: entry.href,
    label: entry.name,
  }
}

const liveEntries = catalogueEntries.filter(isLiveEntry)

const componentLinks = liveEntries.map(createComponentLink)

export const docsGroups: DocsGroup[] = [
  {
    title: en.sectionsGroup,
    links: [
      { href: '/', label: en.introductionLink },
      { href: '/components', label: en.componentsLink },
      { href: '/benchmark', label: en.benchmarkLink },
    ],
  },
  {
    title: en.componentsGroup,
    links: componentLinks,
  },
]
