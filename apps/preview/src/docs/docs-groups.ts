import en from '../en.json'

import {
  type CatalogueHref,
  type CatalogueLiveEntry,
  catalogueEntries,
  pickLiveEntries,
} from './catalogue'
import { type ComponentGroup, componentGroups } from './component-groups'

export interface DocsLink {
  href: '/' | GuideHref | '/design' | '/components' | '/pricing' | CatalogueHref
  label: string
}

export type GuideHref =
  '/why' | '/getting-started' | '/first-screen' | '/with-ai' | '/your-code'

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

export const componentDocsGroups = componentGroups.map(createDocsGroup)

export const componentLinks = componentDocsGroups.flatMap(
  function readLinks(group) {
    return group.links
  },
)

// In the order in which they are read.
export const guideLinks: readonly DocsLink[] = [
  { href: '/why', label: en.whyLink },
  { href: '/getting-started', label: en.gettingStartedLink },
  { href: '/first-screen', label: en.firstScreenLink },
  { href: '/with-ai', label: en.withAiLink },
  { href: '/your-code', label: en.yourCodeLink },
]

const allComponentsLink: DocsLink = {
  href: '/components',
  label: en.componentsLink,
}

// After the last guide the components are next.
export const guideSteps = [...guideLinks, allComponentsLink]

export const docsGroups: DocsGroup[] = [
  {
    id: 'start',
    title: en.startGroup,
    links: [
      { href: '/', label: en.overviewLink },
      ...guideLinks,
      { href: '/design', label: en.designLink },
      allComponentsLink,
      { href: '/pricing', label: en.pricingLink },
    ],
  },
  ...componentDocsGroups,
]
