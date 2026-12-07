import en from '../en.json'

import {
  type CatalogueHref,
  type CatalogueLiveEntry,
  catalogueEntries,
  pickLiveEntries,
} from './catalogue'

export interface DocsLink {
  href: '/' | CatalogueHref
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

const componentEntries = pickLiveEntries(catalogueEntries)
export const componentLinks = componentEntries.map(createComponentLink)

export const allComponentsLink: DocsLink = {
  href: '/',
  label: en.componentsLink,
}

export const docsGroups: DocsGroup[] = [
  {
    title: en.componentsGroup,
    links: [allComponentsLink, ...componentLinks],
  },
]
