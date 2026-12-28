import en from '../en.json'

import {
  type CatalogueHref,
  type CatalogueLiveEntry,
  catalogueEntries,
  pickLiveEntries,
} from './catalogue'
import { type ComponentGroup, componentGroups } from './component-groups'

export interface DocsLink {
  href:
    | '/'
    | '/getting-started'
    | '/design'
    | '/components'
    | '/pricing'
    | CatalogueHref
  label: string
}

export interface DocsGroup {
  id: string
  title: string
  links: DocsLink[]
}

const liveEntries = pickLiveEntries(catalogueEntries)

export function listGroupEntries(group: ComponentGroup): CatalogueLiveEntry[] {
  return group.hrefs.flatMap(function findEntry(href) {
    return liveEntries.filter(function hasHref(entry) {
      return entry.href == href
    })
  })
}

function createDocsGroup(group: ComponentGroup): DocsGroup {
  const entries = listGroupEntries(group)

  const links = entries.map(function createComponentLink(entry) {
    return { href: entry.href, label: entry.name }
  })

  return { id: group.id, title: group.title, links }
}

const componentDocsGroups = componentGroups.map(createDocsGroup)

export const componentLinks = componentDocsGroups.flatMap(
  function readLinks(group) {
    return group.links
  },
)

export const docsGroups: DocsGroup[] = [
  {
    id: 'start',
    title: en.startGroup,
    links: [
      { href: '/', label: en.overviewLink },
      { href: '/getting-started', label: en.gettingStartedLink },
      { href: '/design', label: en.designLink },
      { href: '/components', label: en.componentsLink },
      { href: '/pricing', label: en.pricingLink },
    ],
  },
  ...componentDocsGroups,
]
