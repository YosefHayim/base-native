import {
  type CatalogueHref,
  type ComponentGroup,
  componentGroups,
} from '@/docs/catalogue/component-groups'
import en from '@/en.json'

export interface DocsLink {
  href:
    | '/'
    | GuideHref
    | '/design'
    | '/components'
    | '/compare'
    | '/pricing'
    | CatalogueHref
  label: string
}

export type GuideHref =
  '/why' | '/getting-started' | '/first-screen' | '/with-ai' | '/your-code'

export interface DocsGroup {
  id: string
  title: string
  links: DocsLink[]
}

function createDocsGroup(group: ComponentGroup): DocsGroup {
  const links = group.components.map(function createComponentLink(component) {
    return { href: component.href, label: component.name }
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
      { href: '/compare', label: en.compareLink },
      { href: '/pricing', label: en.pricingLink },
    ],
  },
  ...componentDocsGroups,
]
